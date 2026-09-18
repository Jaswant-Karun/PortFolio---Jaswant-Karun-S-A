// ---------------------------------------------------------------------------
// Coding hub + per-platform analytics pages (GitHub, LeetCode, HackerRank).
// All figures come from the resume; missing metrics render as placeholders
// ("—") and never fabricate statistics.
// ---------------------------------------------------------------------------

import { codingProfiles, config } from '../data';
import {
  Button,
  Card,
  DataValue,
  Icon,
  SectionHeader,
} from '../components/primitives';
import { CodingProfileCard } from '../components/cards';
import { BarChart, ContributionGraph, DonutChart } from '../components/charts';

function getProfile(id) {
  return codingProfiles.find((p) => p.id === id) ?? {};
}

export function Coding() {
  return (
    <div className="pp-page-stack">
      <SectionHeader
        eyebrow="Platforms"
        title="Coding Hub"
        description="A central view of coding platforms and profiles."
      />
      <div className="pp-coding-grid pp-coding-grid--full">
        {codingProfiles.map((profile, index) => (
          <CodingProfileCard key={profile.id} profile={profile} index={index} />
        ))}
      </div>
      {!config.githubApiEnabled && !config.leetcodeApiEnabled ? (
        <Card className="pp-note-card" hover={false}>
          <p className="pp-note">
            Live statistics are disabled. Enable <code>githubApiEnabled</code> / <code>leetcodeApiEnabled</code> in{' '}
            <code>src/professional/data.js</code> and provide real values to replace the placeholders.
          </p>
        </Card>
      ) : null}
    </div>
  );
}

export function GitHub() {
  const gh = getProfile('github');
  const stats = [
    { label: 'Repositories', value: gh.repositories },
    { label: 'Contributions', value: gh.contributions },
    { label: 'Stars', value: gh.stars },
    { label: 'Followers', value: gh.followers },
    { label: 'Following', value: gh.following },
  ];

  return (
    <div className="pp-page-stack">
      <Card className="pp-platform-head" hover={false}>
        <div className="pp-platform-logo"><Icon name="github" size={26} /></div>
        <div className="pp-platform-id">
          <h2>GitHub</h2>
          <span>@{gh.handle}</span>
        </div>
        {gh.url ? (
          <Button href={gh.url} external variant="primary" icon="external">View GitHub Profile</Button>
        ) : null}
      </Card>

      <div className="pp-metric-row">
        {stats.map((s) => (
          <Card className="pp-metric" key={s.label} style={{ '--i': 0 }}>
            <strong><DataValue value={s.value} /></strong>
            <span>{s.label}</span>
          </Card>
        ))}
      </div>

      <div className="pp-two-col">
        <Card hover={false}>
          <SectionHeader eyebrow="Activity" title="Contribution Heatmap" />
          <ContributionGraph weeks={30} />
          <p className="pp-note">Decorative — connect the GitHub API to render real contributions.</p>
        </Card>
        <Card hover={false}>
          <SectionHeader eyebrow="Languages" title="Most Used Languages" />
          <BarChart
            data={[
              { label: 'JavaScript', value: gh.topLanguages ? 1 : null, color: 'var(--pp-accent)' },
              { label: 'Python', value: gh.topLanguages ? 1 : null, color: 'var(--pp-accent-2)' },
              { label: 'Java', value: gh.topLanguages ? 1 : null, color: 'var(--pp-accent-3)' },
            ]}
          />
          <p className="pp-note">Language breakdown is not available in the resume.</p>
        </Card>
      </div>
    </div>
  );
}

export function LeetCode() {
  const lc = getProfile('leetcode');
  const difficulty = [
    { label: 'Easy', value: lc.easy, color: 'var(--pp-accent-3)' },
    { label: 'Medium', value: lc.medium, color: 'var(--pp-accent)' },
    { label: 'Hard', value: lc.hard, color: 'var(--pp-accent-2)' },
  ];
  const hasDifficulty = difficulty.some((d) => d.value != null);

  const overview = [
    { label: 'Total Solved', value: lc.solved },
    { label: 'Acceptance Rate', value: lc.acceptanceRate },
    { label: 'Contest Rating', value: lc.contestRating },
    { label: 'Ranking', value: lc.ranking },
    { label: 'Streak', value: lc.streak },
  ];

  return (
    <div className="pp-page-stack">
      <Card className="pp-platform-head" hover={false}>
        <div className="pp-platform-logo"><Icon name="code" size={26} /></div>
        <div className="pp-platform-id">
          <h2>LeetCode</h2>
          <span>@{lc.handle}</span>
        </div>
        {lc.url ? (
          <Button href={lc.url} external variant="primary" icon="external">View Profile</Button>
        ) : null}
      </Card>

      <div className="pp-metric-row">
        {overview.map((s) => (
          <Card className="pp-metric" key={s.label} style={{ '--i': 0 }}>
            <strong><DataValue value={s.value} /></strong>
            <span>{s.label}</span>
          </Card>
        ))}
      </div>

      <div className="pp-two-col">
        <Card hover={false}>
          <SectionHeader eyebrow="Breakdown" title="Problems by Difficulty" />
          {hasDifficulty ? (
            <DonutChart
              segments={difficulty.filter((d) => d.value != null)}
              centerLabel="Solved"
              centerValue={lc.solved}
            />
          ) : (
            <div className="pp-empty-chart">
              <p className="pp-note">
                Easy / Medium / Hard counts are not available in the resume. Add them in{' '}
                <code>src/professional/data.js</code>.
              </p>
            </div>
          )}
        </Card>
        <Card hover={false}>
          <SectionHeader eyebrow="Progress" title="Difficulty Distribution" />
          <BarChart data={difficulty} />
          <p className="pp-note">Total solved (100+ on LeetCode, 600+ DSA overall) is from the resume.</p>
        </Card>
      </div>
    </div>
  );
}

export function HackerRank() {
  const hr = getProfile('hackerrank');
  return (
    <div className="pp-page-stack">
      <Card className="pp-platform-head" hover={false}>
        <div className="pp-platform-logo"><Icon name="code" size={26} /></div>
        <div className="pp-platform-id">
          <h2>HackerRank</h2>
          <span>@{hr.handle}</span>
        </div>
        {hr.url ? (
          <Button href={hr.url} external variant="primary" icon="external">View Profile</Button>
        ) : null}
      </Card>

      <div className="pp-two-col">
        <Card hover={false}>
          <SectionHeader eyebrow="Profile" title="Badges & Skills" />
          <dl className="pp-snapshot-grid">
            <div><dt>Badges</dt><dd><DataValue value={hr.badges} /></dd></div>
            <div><dt>Skills</dt><dd><DataValue value={hr.skills} /></dd></div>
            <div><dt>Certifications</dt><dd><DataValue value={hr.certifications} /></dd></div>
          </dl>
          <p className="pp-note">
            HackerRank metrics are not present in the resume. Add them in <code>src/professional/data.js</code>.
          </p>
        </Card>
        <Card hover={false}>
          <SectionHeader eyebrow="Activity" title="Problem Solving" />
          <ContributionGraph weeks={20} seed={13} />
          <p className="pp-note">Decorative activity view.</p>
        </Card>
      </div>
    </div>
  );
}
