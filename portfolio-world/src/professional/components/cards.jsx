// ---------------------------------------------------------------------------
// Domain cards for the Professional Portfolio pages.
// Every card is data-driven from `data.js` and never invents values.
// ---------------------------------------------------------------------------

import { useState } from 'react';
import { useReveal, Link } from '../runtime';
import { relatedProjects } from '../data';
import { Badge, Button, Card, DataValue, Icon, Placeholder } from './primitives';

export function ProjectCard({ project, index = 0 }) {
  return (
    <Card className="pp-project-card" style={{ '--i': index }}>
      <div className="pp-project-media" aria-hidden="true">
        {project.image ? (
          <img src={project.image} alt="" loading="lazy" />
        ) : (
          <span className="pp-project-media-fallback"><Icon name="folder" size={28} /></span>
        )}
        <Badge tone="success" className="pp-project-status">{project.status}</Badge>
      </div>
      <div className="pp-project-body">
        <h3 className="pp-project-name">{project.name}</h3>
        <p className="pp-project-desc">{project.description}</p>
        <div className="pp-tags">
          {project.tech.map((t) => (
            <span className="pp-tag" key={t}>{t}</span>
          ))}
        </div>
      </div>
      <div className="pp-project-actions">
        <Link to={`/professional/projects/${project.slug}`} className="pp-btn pp-btn--primary">
          <Icon name="write" size={16} /> <span>View Case Study</span>
        </Link>
        {project.repo ? (
          <Button href={project.repo} external variant="ghost" icon="github">Code</Button>
        ) : (
          <Button variant="ghost" icon="github" disabled title="Repository link not configured">
            Code
          </Button>
        )}
        {project.demo ? (
          <Button href={project.demo} external variant="ghost" icon="external">Live Demo</Button>
        ) : (
          <Button variant="ghost" icon="external" disabled title="Live demo not configured">
            Live Demo
          </Button>
        )}
      </div>
    </Card>
  );
}

function TimelineItem({ item, children, index }) {
  const [ref, visible] = useReveal();
  return (
    <li
      ref={ref}
      className={`pp-timeline-item${visible ? ' pp-timeline-item--in' : ''}`}
      style={{ '--i': index }}
    >
      <span className="pp-timeline-dot" aria-hidden="true" />
      <Card className="pp-timeline-card" hover={false}>
        {children}
      </Card>
    </li>
  );
}

export function ExperienceTimeline({ items }) {
  return (
    <ol className="pp-timeline">
      {items.map((item, index) => (
        <TimelineItem key={item.id} item={item} index={index}>
          <div className="pp-timeline-head">
            <div>
              <h3>{item.role}</h3>
              <div className="pp-timeline-org">{item.organization}</div>
            </div>
            <Badge tone="neutral">{item.duration}</Badge>
          </div>
          {item.location ? (
            <div className="pp-timeline-loc"><Icon name="pin" size={14} /> {item.location}</div>
          ) : null}
          <ul className="pp-bullets">
            {item.responsibilities.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          <div className="pp-tags">
            {item.technologies.map((t) => (
              <span className="pp-tag" key={t}>{t}</span>
            ))}
          </div>
        </TimelineItem>
      ))}
    </ol>
  );
}

export function LeadershipList({ items }) {
  return (
    <ol className="pp-timeline pp-timeline--leadership">
      {items.map((item, index) => (
        <TimelineItem key={item.id} item={item} index={index}>
          <div className="pp-timeline-head">
            <h3>{item.title}</h3>
            {item.date ? <Badge tone="neutral">{item.date}</Badge> : null}
          </div>
          <p className="pp-leadership-detail">{item.detail}</p>
        </TimelineItem>
      ))}
    </ol>
  );
}

export function AchievementCard({ achievement, index = 0 }) {
  const tone =
    achievement.category === 'Hackathon' ? 'accent' : achievement.category === 'Academic' ? 'success' : 'info';
  return (
    <Card className="pp-achievement-card" style={{ '--i': index }}>
      <div className="pp-achievement-icon" data-tone={tone}>
        <Icon name={achievement.category === 'Coding' ? 'code' : 'trophy'} size={20} />
      </div>
      <div className="pp-achievement-body">
        <Badge tone={tone}>{achievement.category}</Badge>
        <h3>{achievement.title}</h3>
        <p>{achievement.detail}</p>
      </div>
      {achievement.proof ? (
        <Button href={achievement.proof} external variant="ghost" icon="badge">Certificate</Button>
      ) : null}
    </Card>
  );
}

export function CertificationCard({ certification, index = 0 }) {
  return (
    <Card className="pp-cert-card" style={{ '--i': index }}>
      <div className="pp-cert-icon"><Icon name="badge" size={22} /></div>
      <div className="pp-cert-body">
        <h3>{certification.name}</h3>
        <div className="pp-cert-issuer">{certification.issuer}</div>
        <div className="pp-cert-meta">
          {certification.category ? <Badge tone="accent">{certification.category}</Badge> : null}
          {certification.date ? <Badge tone="neutral">{certification.date}</Badge> : null}
          <span className="pp-cert-id">
            ID: <DataValue value={certification.credentialId} />
          </span>
        </div>
      </div>
      {certification.verifyUrl ? (
        <Button href={certification.verifyUrl} external variant="ghost" icon="check">Verify</Button>
      ) : (
        <Button variant="ghost" icon="check" disabled title="Verification URL not configured">Verify</Button>
      )}
    </Card>
  );
}

// Individual skill chip with a hover tooltip (spec §8) showing the technology,
// its category and the real projects that use it. Related projects are derived
// from each project's tech tags in `data.js` — never invented.
function SkillChip({ skill, category }) {
  const [open, setOpen] = useState(false);
  const related = relatedProjects(skill.name);
  return (
    <span
      className="pp-skill"
      tabIndex={0}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span className="pp-skill-name">{skill.name}</span>
      {skill.level ? <span className="pp-skill-level">{skill.level}</span> : null}
      {open ? (
        <span className="pp-skill-tip" role="tooltip">
          <span className="pp-skill-tip-name">{skill.name}</span>
          <span className="pp-skill-tip-cat">{category}</span>
          <span className="pp-skill-tip-label">Related projects</span>
          {related.length ? (
            <span className="pp-skill-tip-projects">{related.join(' · ')}</span>
          ) : (
            <span className="pp-skill-tip-empty">No tagged project yet</span>
          )}
        </span>
      ) : null}
    </span>
  );
}

export function SkillGroup({ group }) {
  return (
    <Card className="pp-skill-group" hover={false}>
      <h3 className="pp-skill-group-title">{group.category}</h3>
      <div className="pp-tags pp-tags--skills">
        {group.skills.map((skill) => (
          <SkillChip key={skill.name} skill={skill} category={group.category} />
        ))}
      </div>
    </Card>
  );
}

export function CodingProfileCard({ profile, index = 0 }) {
  const stats = [
    { label: 'Solved', value: profile.solved },
    { label: 'Ranking', value: profile.ranking },
    { label: 'Streak', value: profile.streak },
    { label: 'Repositories', value: profile.repositories },
    { label: 'Stars', value: profile.stars },
    { label: 'Followers', value: profile.followers },
  ].filter((s) => s.value !== undefined);

  return (
    <Card className="pp-coding-card" style={{ '--i': index }}>
      <div className="pp-coding-head">
        <div className="pp-coding-logo"><Icon name={profile.id === 'github' ? 'github' : 'code'} size={22} /></div>
        <div>
          <h3>{profile.name}</h3>
          <div className="pp-coding-handle">@{profile.handle}</div>
        </div>
      </div>
      <div className="pp-coding-stats">
        {stats.map((s) => (
          <div className="pp-coding-stat" key={s.label}>
            <strong><DataValue value={s.value} /></strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
      {profile.url ? (
        <Button href={profile.url} external variant="secondary" icon="external">View Profile</Button>
      ) : (
        <Placeholder>Profile link not configured</Placeholder>
      )}
    </Card>
  );
}
