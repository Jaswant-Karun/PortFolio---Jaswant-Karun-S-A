// ---------------------------------------------------------------------------
// Skills page — an interactive, searchable skills matrix.
// No fabricated proficiency percentages: skills render as clean chips.
// ---------------------------------------------------------------------------

import { useMemo, useState } from 'react';
import { skillCategories } from '../data';
import { SectionHeader, Card } from '../components/primitives';
import { SkillGroup } from '../components/cards';

export default function Skills() {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('All');

  const categories = useMemo(() => ['All', ...skillCategories.map((g) => g.category)], []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skillCategories
      .filter((g) => active === 'All' || g.category === active)
      .map((g) => ({
        ...g,
        skills: q ? g.skills.filter((s) => s.name.toLowerCase().includes(q)) : g.skills,
      }))
      .filter((g) => g.skills.length > 0);
  }, [query, active]);

  return (
    <div className="pp-page-stack">
      <SectionHeader
        eyebrow="Toolkit"
        title="Skills"
        description="Technologies grouped by domain, sourced directly from the resume."
        action={
          <div className="pp-search">
            <input
              type="search"
              value={query}
              placeholder="Search skills…"
              aria-label="Search skills"
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        }
      />

      <div className="pp-filter pp-filter--wrap" role="tablist" aria-label="Filter skill categories">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={active === cat}
            className={`pp-filter-btn${active === cat ? ' pp-filter-btn--active' : ''}`}
            onClick={() => setActive(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="pp-skills-grid">
        {filtered.map((group) => (
          <SkillGroup key={group.category} group={group} />
        ))}
      </div>

      {!filtered.length ? (
        <Card hover={false}><p className="pp-note">No skills match your search.</p></Card>
      ) : null}
    </div>
  );
}
