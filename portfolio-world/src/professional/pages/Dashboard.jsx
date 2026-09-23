// ---------------------------------------------------------------------------
// Dashboard — the landing page of the Professional Portfolio.
// ---------------------------------------------------------------------------

import { Link } from '../runtime';
import {
  personal,
  quickStats,
  projects,
  experience,
  achievements,
  codingProfiles,
  socialLinks,
  statusFocus,
} from '../data';
import {
  Badge,
  Button,
  Card,
  Icon,
  ResumeButton,
  SectionHeader,
  SocialLinks,
  StatCard,
} from '../components/primitives';
import { ProjectCard, ExperienceTimeline, AchievementCard, CodingProfileCard } from '../components/cards';
import { ContributionGraph } from '../components/charts';

const HERO_SOCIALS = ['github', 'linkedin', 'leetcode', 'email'];

// Futuristic developer status card shown beside the hero (spec §6).
function DeveloperStatus() {
  return (
    <Card className="pp-devstatus" hover={false}>
      <div className="pp-devstatus-head">
        <span className="pp-devstatus-logo" aria-hidden="true">JK</span>
        <span className="pp-devstatus-name">{personal.name}</span>
      </div>
      <div className="pp-devstatus-row">
        <span className="pp-devstatus-label">Status</span>
        <span className="pp-status"><i className="pp-status-dot" /> {personal.availabilityLabel}</span>
      </div>
      <div className="pp-devstatus-row">
        <span className="pp-devstatus-label">Focus</span>
        <div className="pp-devstatus-focus">
          {statusFocus.map((f) => <span className="pp-tag" key={f}>{f}</span>)}
        </div>
      </div>
      <div className="pp-devstatus-row">
        <span className="pp-devstatus-label">Location</span>
        <span className="pp-devstatus-value">{personal.location}</span>
      </div>
      <div className="pp-devstatus-row">
        <span className="pp-devstatus-label">Education</span>
        <span className="pp-devstatus-value">
          {personal.degree}
          <small>{personal.college}</small>
        </span>
      </div>
    </Card>
  );
}

function Hero() {
  return (
    <Card className="pp-hero" hover={false}>
      <div className="pp-hero-grid" aria-hidden="true" />
      <div className="pp-hero-copy">
        <span className="pp-status">
          <i className="pp-status-dot" /> {personal.availabilityLabel}
        </span>
        <h1 className="pp-hero-name">{personal.name}</h1>
        <p className="pp-hero-subtitle">{personal.subtitle}</p>
        <p className="pp-hero-intro">{personal.intro}</p>
        <div className="pp-hero-actions">
          <Link to="/professional/projects" className="pp-btn pp-btn--primary">
            <Icon name="folder" size={16} /> <span>View Projects</span>
          </Link>
          <Link to="/professional/contact" className="pp-btn pp-btn--secondary">
            <Icon name="mail" size={16} /> <span>Contact Me</span>
          </Link>
          <ResumeButton variant="ghost" />
        </div>
        <SocialLinks
          className="pp-hero-social"
          links={socialLinks.filter((l) => HERO_SOCIALS.includes(l.id))}
        />
      </div>
      <div className="pp-hero-side">
        <DeveloperStatus />
      </div>
    </Card>
  );
}

function ProfileSnapshot() {
  return (
    <Card className="pp-snapshot" hover={false}>
      <SectionHeader eyebrow="Snapshot" title="Profile" />
      <dl className="pp-snapshot-grid">
        <div><dt>Name</dt><dd>{personal.name}</dd></div>
        <div><dt>Degree</dt><dd>{personal.degree}</dd></div>
        <div><dt>College</dt><dd>{personal.college}</dd></div>
        <div><dt>Academic Year</dt><dd>{personal.academicYear}</dd></div>
        <div><dt>CGPA</dt><dd>{personal.cgpa} / {personal.cgpaScale}</dd></div>
        <div><dt>Location</dt><dd>{personal.location}</dd></div>
      </dl>
      <div className="pp-snapshot-interests">
        <span className="pp-eyebrow">Career interests</span>
        <div className="pp-tags">
          {personal.interests.map((i) => (
            <span className="pp-tag" key={i}>{i}</span>
          ))}
        </div>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const featuredProjects = featured.length ? featured : projects.slice(0, 4);

  return (
    <div className="pp-dashboard">
      <Hero />

      <section className="pp-block">
        <SectionHeader
          eyebrow="At a glance"
          title="Quick Stats"
          description="Key numbers drawn directly from the resume and portfolio data."
        />
        <div className="pp-stats-grid">
          {quickStats.map((stat, index) => (
            <StatCard key={stat.id} stat={stat} index={index} />
          ))}
        </div>
      </section>

      <div className="pp-two-col">
        <ProfileSnapshot />
        <Card className="pp-activity-card" hover={false}>
          <SectionHeader eyebrow="Activity" title="Coding Activity" />
          <ContributionGraph weeks={26} />
          <p className="pp-note">
            Decorative activity view — connect the GitHub API to render live contributions.
          </p>
          <Link to="/professional/coding" className="pp-link-more">
            Open Coding Hub <Icon name="arrowLeft" size={14} className="pp-flip" />
          </Link>
        </Card>
      </div>

      <section className="pp-block">
        <SectionHeader
          eyebrow="Showcase"
          title="Featured Projects"
          action={
            <Link to="/professional/projects" className="pp-link-more">
              View all <Icon name="arrowLeft" size={14} className="pp-flip" />
            </Link>
          }
        />
        <div className="pp-projects-grid">
          {featuredProjects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </section>

      <div className="pp-two-col">
        <section className="pp-block">
          <SectionHeader
            eyebrow="Timeline"
            title="Experience"
            action={
              <Link to="/professional/experience" className="pp-link-more">
                View all <Icon name="arrowLeft" size={14} className="pp-flip" />
              </Link>
            }
          />
          <ExperienceTimeline items={experience.slice(0, 2)} />
        </section>

        <section className="pp-block">
          <SectionHeader
            eyebrow="Wins"
            title="Recent Achievements"
            action={
              <Link to="/professional/achievements" className="pp-link-more">
                View all <Icon name="arrowLeft" size={14} className="pp-flip" />
              </Link>
            }
          />
          <div className="pp-achievements-list">
            {achievements.slice(0, 3).map((item, index) => (
              <AchievementCard key={item.id} achievement={item} index={index} />
            ))}
          </div>
        </section>
      </div>

      <section className="pp-block">
        <SectionHeader
          eyebrow="Platforms"
          title="Coding Profiles"
          action={
            <Link to="/professional/coding" className="pp-link-more">
              Open hub <Icon name="arrowLeft" size={14} className="pp-flip" />
            </Link>
          }
        />
        <div className="pp-coding-grid">
          {codingProfiles.slice(0, 3).map((profile, index) => (
            <CodingProfileCard key={profile.id} profile={profile} index={index} />
          ))}
        </div>
      </section>

      <Card className="pp-cta" hover={false}>
        <div>
          <Badge tone="accent">Let&apos;s connect</Badge>
          <h2>Interested in working together?</h2>
          <p>{personal.intro}</p>
        </div>
        <div className="pp-cta-actions">
          <Link to="/professional/contact" className="pp-btn pp-btn--primary">
            <Icon name="mail" size={16} /> <span>Contact Me</span>
          </Link>
          <ResumeButton variant="secondary" />
        </div>
      </Card>
    </div>
  );
}
