// ---------------------------------------------------------------------------
// Experience page (work experience + leadership, kept separate) and
// Achievements page.
// ---------------------------------------------------------------------------

import { useMemo, useState } from 'react';
import { experience, leadership, achievements } from '../data';
import { SectionHeader, Card, Badge } from '../components/primitives';
import { ExperienceTimeline, LeadershipList, AchievementCard } from '../components/cards';

export function Experience() {
  return (
    <div className="pp-page-stack">
      <section className="pp-block">
        <SectionHeader
          eyebrow="Career"
          title="Work Experience"
          description="Internships and professional roles."
        />
        <ExperienceTimeline items={experience} />
      </section>

      <section className="pp-block">
        <SectionHeader
          eyebrow="Community"
          title="Leadership & Responsibility"
          description="Campus, community and organizational roles — listed separately from work experience."
        />
        <LeadershipList items={leadership} />
      </section>
    </div>
  );
}

const FILTERS = ['All', 'Academic', 'Hackathon', 'Coding', 'Recognition'];

export function Achievements() {
  const [filter, setFilter] = useState('All');
  const categories = useMemo(
    () => FILTERS.filter((f) => f === 'All' || achievements.some((a) => a.category === f)),
    [],
  );
  const visible = filter === 'All' ? achievements : achievements.filter((a) => a.category === filter);

  return (
    <div className="pp-page-stack">
      <SectionHeader
        eyebrow="Wins"
        title="Achievements"
        description="Academic, hackathon and coding accomplishments verified from the resume."
        action={
          <div className="pp-filter" role="tablist" aria-label="Filter achievements">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filter === cat}
                className={`pp-filter-btn${filter === cat ? ' pp-filter-btn--active' : ''}`}
                onClick={() => setFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        }
      />
      <div className="pp-achievements-list pp-achievements-list--full">
        {visible.map((item, index) => (
          <AchievementCard key={item.id} achievement={item} index={index} />
        ))}
      </div>
      {!visible.length ? (
        <Card hover={false}><Badge tone="neutral">No achievements in this category</Badge></Card>
      ) : null}
    </div>
  );
}
