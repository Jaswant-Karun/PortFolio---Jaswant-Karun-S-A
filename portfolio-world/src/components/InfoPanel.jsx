import { projects, resume, skills, achievements, leadership, certifications, resumePath, resumeFileName } from '../data/portfolio';

function experienceFacts() {
  const items = resume.sections.find((section) => section.id === 'experience')?.items ?? [];
  return items.flatMap((item) => [
    { title: `${item.role} · ${item.company}`, detail: `${item.start} - ${item.end}` },
    ...(item.bullets ?? []).map((bullet) => ({ title: bullet, detail: '' })),
  ]);
}

function getQuestFacts(quest) {
  if (!quest) return [];

  if (quest.id === 'projects') {
    return projects.map((project) => ({ title: project.title, detail: project.description }));
  }

  if (quest.id === 'skills') {
    return skills.map((skill) => ({ title: skill.name, detail: skill.level }));
  }

  if (quest.id === 'experience' || quest.id === 'internships') {
    return experienceFacts();
  }

  if (quest.id === 'education') {
    const items = resume.sections.find((section) => section.id === 'education')?.items ?? [];
    return items.map((item) => ({ title: item.school, detail: `${item.degree} · ${item.year}` }));
  }

  if (quest.id === 'achievements') {
    return [
      ...achievements.map((item) => ({ title: item.title, detail: item.detail })),
      ...certifications.map((item) => ({ title: `🎓 ${item.title}`, detail: item.detail })),
    ];
  }

  if (quest.id === 'leadership') {
    return leadership.map((item) => ({ title: item.title, detail: item.detail }));
  }

  if (quest.id === 'contact') {
    return Object.entries(resume.contact).map(([key, value]) => ({ title: key, detail: value }));
  }

  if (quest.id === 'profile') {
    return resume.highlights.map((highlight) => ({ title: 'Highlight', detail: highlight }));
  }

  return resume.highlights.map((highlight) => ({ title: 'Highlight', detail: highlight }));
}

export default function InfoPanel({ quest, onClose }) {
  if (!quest) {
    return null;
  }

  const facts = getQuestFacts(quest);

  return (
    <section className="info-panel">
      <div className="info-header">
        <div>
          <span className="info-tag">{quest.tag}</span>
          <h3>{quest.title}</h3>
        </div>
        <button type="button" className="close-button" onClick={onClose}>
          Close
        </button>
      </div>
      <p>{quest.detail}</p>
      {facts.length > 0 && (
        <div className="info-facts">
          {facts.map((fact, index) => (
            <article key={`${fact.title}-${index}`} className="fact-card">
              <strong>{fact.title}</strong>
              {fact.detail ? (
                fact.detail.startsWith('http') ? (
                  <a href={fact.detail} target="_blank" rel="noopener noreferrer">
                    {fact.detail}
                  </a>
                ) : (
                  <span>{fact.detail}</span>
                )
              ) : null}
            </article>
          ))}
        </div>
      )}
      <div className="info-actions">
        <button type="button" className="secondary-button" onClick={onClose}>
          Return to World
        </button>
        <a
          className="primary-button compact"
          href={resumePath}
          download={resumeFileName}
          title="Download Jaswant Karun S A's resume (PDF)"
        >
          Download Resume
        </a>
      </div>
    </section>
  );
}