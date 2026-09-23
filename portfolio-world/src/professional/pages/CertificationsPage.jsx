// ---------------------------------------------------------------------------
// Certifications page — interactive wall with category filtering (spec §13).
// Categories are derived from the real certification titles in `data.js`;
// nothing is invented.
// ---------------------------------------------------------------------------

import { useMemo, useState } from 'react';
import { certifications, certificationFilters } from '../data';
import { SectionHeader, Card, Badge } from '../components/primitives';
import { CertificationCard } from '../components/cards';

export default function Certifications() {
  const [filter, setFilter] = useState('All');
  // Only offer filters that actually match a certification (plus "All").
  const categories = useMemo(
    () =>
      certificationFilters.filter(
        (f) => f === 'All' || certifications.some((c) => c.category === f),
      ),
    [],
  );
  const visible =
    filter === 'All' ? certifications : certifications.filter((c) => c.category === filter);

  return (
    <div className="pp-page-stack">
      <SectionHeader
        eyebrow="Credentials"
        title="Certifications"
        description="Professional certifications and learning credentials. Credential IDs and verification links are left as configurable placeholders — none are invented."
        action={
          <div className="pp-filter" role="tablist" aria-label="Filter certifications">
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
      <div className="pp-certs-grid">
        {visible.map((cert, index) => (
          <CertificationCard key={cert.id} certification={cert} index={index} />
        ))}
      </div>
      {!visible.length ? (
        <Card hover={false}><Badge tone="neutral">No certifications in this category</Badge></Card>
      ) : null}
      <Card className="pp-note-card" hover={false}>
        <p className="pp-note">
          Add credential IDs and verification URLs in <code>src/professional/data.js</code> to enable the
          Verify buttons.
        </p>
      </Card>
    </div>
  );
}
