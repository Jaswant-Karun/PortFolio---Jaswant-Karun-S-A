// ---------------------------------------------------------------------------
// Certifications page.
// ---------------------------------------------------------------------------

import { certifications } from '../data';
import { SectionHeader, Card } from '../components/primitives';
import { CertificationCard } from '../components/cards';

export default function Certifications() {
  return (
    <div className="pp-page-stack">
      <SectionHeader
        eyebrow="Credentials"
        title="Certifications"
        description="Professional certifications and learning credentials. Credential IDs and verification links are left as configurable placeholders — none are invented."
      />
      <div className="pp-certs-grid">
        {certifications.map((cert, index) => (
          <CertificationCard key={cert.id} certification={cert} index={index} />
        ))}
      </div>
      <Card className="pp-note-card" hover={false}>
        <p className="pp-note">
          Add credential IDs and verification URLs in <code>src/professional/data.js</code> to enable the
          Verify buttons.
        </p>
      </Card>
    </div>
  );
}
