// ---------------------------------------------------------------------------
// Profile snapshot page + Education page.
// ---------------------------------------------------------------------------

import {
  personal,
  education,
  socialLinks,
  resumeHighlights,
  quickStats,
  profileCards,
} from '../data';
import {
  Badge,
  Card,
  DataValue,
  Icon,
  ProfileCard,
  ResumeButton,
  SectionHeader,
  SocialLinks,
  StatCard,
} from '../components/primitives';

export function Profile() {
  return (
    <div className="pp-page-stack">
      <Card className="pp-profile-hero" hover={false}>
        <ProfileCard personal={personal} />
        <div className="pp-profile-actions">
          <ResumeButton variant="primary" />
          <SocialLinks
            links={socialLinks.filter((l) => ['linkedin', 'github', 'leetcode', 'medium'].includes(l.id))}
          />
        </div>
      </Card>

      <section className="pp-block">
        <SectionHeader eyebrow="Introduction" title="About" />
        <Card hover={false} className="pp-about">
          <p>{personal.summary}</p>
        </Card>
        <div className="pp-about-cards">
          {profileCards.map((card, index) => (
            <Card className="pp-about-card" key={card.id} style={{ '--i': index }}>
              <span className="pp-about-card-icon"><Icon name={card.icon} size={20} /></span>
              <span className="pp-about-card-label">{card.label}</span>
              <span className="pp-about-card-value">{card.value}</span>
            </Card>
          ))}
        </div>
      </section>

      <section className="pp-block">
        <SectionHeader eyebrow="Facts" title="Details" />
        <Card hover={false} className="pp-details">
          <dl className="pp-snapshot-grid pp-snapshot-grid--wide">
            <div><dt>Full Name</dt><dd>{personal.name}</dd></div>
            <div><dt>Degree</dt><dd>{personal.degree}</dd></div>
            <div><dt>College</dt><dd>{personal.college}</dd></div>
            <div><dt>Academic Year</dt><dd>{personal.academicYear}</dd></div>
            <div><dt>CGPA</dt><dd>{personal.cgpa} / {personal.cgpaScale}</dd></div>
            <div><dt>Location</dt><dd>{personal.location}</dd></div>
            <div><dt>Email</dt><dd>{personal.email}</dd></div>
            <div><dt>Phone</dt><dd>{personal.phone}</dd></div>
            <div><dt>Availability</dt><dd>{personal.openToOpportunities ? 'Open to opportunities' : 'Not available'}</dd></div>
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
      </section>

      <section className="pp-block">
        <SectionHeader eyebrow="Metrics" title="Snapshot Numbers" />
        <div className="pp-stats-grid">
          {quickStats.slice(0, 4).map((stat, index) => (
            <StatCard key={stat.id} stat={stat} index={index} />
          ))}
        </div>
      </section>

      <section className="pp-block">
        <SectionHeader eyebrow="Resume" title="Highlights" />
        <ul className="pp-highlights">
          {resumeHighlights.map((h) => (
            <li key={h}><Icon name="check" size={16} /> <span>{h}</span></li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function Education() {
  return (
    <div className="pp-page-stack">
      <SectionHeader
        eyebrow="Academics"
        title="Education"
        description="Formal education and academic milestones."
      />
      <div className="pp-education-list">
        {education.map((edu, index) => (
          <Card className="pp-edu-card" key={edu.id} style={{ '--i': index }}>
            <div className="pp-edu-icon"><Icon name="cap" size={22} /></div>
            <div className="pp-edu-body">
              <h3>{edu.credential}</h3>
              <div className="pp-edu-school">{edu.institution}</div>
              <div className="pp-edu-meta">
                <Badge tone="neutral">{edu.period}</Badge>
                <Badge tone="success">{edu.score}</Badge>
              </div>
              {edu.details?.length ? (
                <ul className="pp-bullets">
                  {edu.details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              ) : null}
              {edu.coursework ? (
                <div className="pp-edu-coursework">
                  <span className="pp-eyebrow">Relevant coursework</span>
                  <p>{edu.coursework}</p>
                </div>
              ) : (
                <p className="pp-note">Coursework not specified in the resume.</p>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Card className="pp-cgpa-card" hover={false}>
        <div className="pp-cgpa-value"><DataValue value={personal.cgpa} /></div>
        <div className="pp-cgpa-label">Cumulative GPA (out of {personal.cgpaScale})</div>
      </Card>
    </div>
  );
}
