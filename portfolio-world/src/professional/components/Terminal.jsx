// ---------------------------------------------------------------------------
// Interactive Terminal — an optional, unobtrusive "developer command center"
// overlay (spec §19). It is purely informational: every line is derived from
// the real data layer in `../data`, external links open in a new tab and the
// resume command triggers the existing download. Nothing is fabricated.
//
// The launcher lives in the shell so the terminal is reachable from any page
// but never blocks normal browsing (recruiters can ignore it entirely).
// ---------------------------------------------------------------------------

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './primitives';
import {
  personal,
  projects,
  skillCategories,
  experience,
  leadership,
  education,
  certifications,
  achievements,
  codingProfiles,
  socialLinks,
  resumeHighlights,
  config,
} from '../data';

const COMMANDS = [
  'help',
  'about',
  'skills',
  'projects',
  'experience',
  'education',
  'certifications',
  'achievements',
  'github',
  'leetcode',
  'resume',
  'contact',
  'clear',
];

// A single rendered line. `href` turns it into a link; `kind` drives styling.
function l(text, kind = 'text', href = null, external = false) {
  return { text, kind, href, external };
}

function findProfile(id) {
  return codingProfiles.find((p) => p.id === id);
}

function findLink(id) {
  return socialLinks.find((s) => s.id === id);
}

// Build the output lines for a command. `clear` is handled by the caller.
function runCommand(raw) {
  const cmd = raw.trim().toLowerCase();

  switch (cmd) {
    case 'help':
      return [
        l('Available commands:', 'muted'),
        ...COMMANDS.map((c) => l(`  ${c}`, 'accent')),
        l('Type a command and press Enter, or click a suggestion chip.', 'muted'),
      ];

    case 'about':
      return [
        l(personal.name, 'heading'),
        l(personal.role, 'text'),
        l(`${personal.degree} · ${personal.college}`, 'muted'),
        l(`Location: ${personal.location}`, 'muted'),
        l(`CGPA: ${personal.cgpa} / ${personal.cgpaScale}`, 'muted'),
        l(personal.intro, 'text'),
      ];

    case 'skills':
      return skillCategories.flatMap((group) => [
        l(`${group.category}:`, 'accent'),
        l(`  ${group.skills.map((s) => s.name).join(', ')}`, 'text'),
      ]);

    case 'projects':
      return projects.flatMap((p) => {
        const out = [l(p.name, 'accent'), l(`  ${p.description}`, 'muted')];
        if (p.repo) out.push(l('  repository', 'link', p.repo, true));
        if (p.demo) out.push(l('  live demo', 'link', p.demo, true));
        return out;
      });

    case 'experience':
      return [
        ...experience.flatMap((e) => [
          l(`${e.role} — ${e.organization}`, 'accent'),
          l(`  ${e.duration}`, 'muted'),
        ]),
        l('Leadership & responsibilities:', 'heading'),
        ...leadership.map((item) =>
          l(`  ${item.title}${item.date ? ` · ${item.date}` : ''}`, 'text'),
        ),
      ];

    case 'education':
      return education.flatMap((ed) => [
        l(ed.institution, 'accent'),
        l(`  ${ed.credential}`, 'text'),
        l(`  ${ed.period}${ed.score ? ` · ${ed.score}` : ''}`, 'muted'),
      ]);

    case 'certifications':
      return certifications.flatMap((c) => [
        l(c.name, 'accent'),
        l(`  ${[c.issuer, c.date].filter(Boolean).join(' · ') || 'Details pending'}`, 'muted'),
      ]);

    case 'achievements':
      return achievements.flatMap((a) => [
        l(`${a.title}`, 'accent'),
        l(`  ${a.category}${a.detail ? ` · ${a.detail}` : ''}`, 'muted'),
      ]);

    case 'github': {
      const gh = findProfile('github');
      const link = findLink('github');
      const out = [l('GitHub', 'heading')];
      if (gh?.handle) out.push(l(`  @${gh.handle}`, 'text'));
      if (link?.href) out.push(l('  open profile', 'link', link.href, true));
      out.push(l('  Live stats are not connected — run `leetcode` or visit the profile.', 'muted'));
      return out;
    }

    case 'leetcode': {
      const lc = findProfile('leetcode');
      const out = [l('LeetCode', 'heading')];
      if (lc?.handle) out.push(l(`  @${lc.handle}`, 'text'));
      if (lc?.solved) out.push(l(`  Problems solved: ${lc.solved}`, 'text'));
      if (lc?.url) out.push(l('  open profile', 'link', lc.url, true));
      return out;
    }

    case 'resume': {
      const out = [l('Resume', 'heading')];
      out.push(l('  download resume (PDF)', 'link', config.resumePath, false));
      if (resumeHighlights?.length) {
        out.push(l('Highlights:', 'muted'));
        resumeHighlights.forEach((h) => out.push(l(`  • ${h}`, 'text')));
      }
      return out;
    }

    case 'contact': {
      const out = [l("Let's build something together", 'heading')];
      if (personal.email) out.push(l(`  ${personal.email}`, 'link', `mailto:${personal.email}`));
      if (personal.phone) {
        out.push(l(`  ${personal.phone}`, 'link', `tel:${personal.phone.replace(/\s/g, '')}`));
      }
      ['linkedin', 'github', 'leetcode'].forEach((id) => {
        const link = findLink(id);
        if (link?.href) out.push(l(`  ${link.label}`, 'link', link.href, true));
      });
      out.push(l(`  Location: ${personal.location}`, 'muted'));
      return out;
    }

    default:
      return [l(`command not found: ${cmd}`, 'error'), l('Type `help` to see available commands.', 'muted')];
  }
}

const BANNER = [
  l('Jaswant Karun S A — developer terminal', 'heading'),
  l('Type `help` to list commands. This panel is optional; close it any time.', 'muted'),
];

let uid = 0;
function keyify(lines) {
  return lines.map((ln) => ({ ...ln, id: `t${uid++}` }));
}

export function TerminalLauncher() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState(() => keyify(BANNER));
  const [value, setValue] = useState('');
  const [history, setHistory] = useState([]);
  const [histIndex, setHistIndex] = useState(-1);
  const logRef = useRef(null);
  const inputRef = useRef(null);

  const suggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter((c) => c.startsWith(q));
  }, [value]);

  // Keep the newest output in view.
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [log, open]);

  // Focus the prompt when the panel opens.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Escape closes the terminal.
  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const submit = useCallback((raw) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const echo = [{ text: cmd, kind: 'cmd', id: `t${uid++}` }];
    if (cmd.toLowerCase() === 'clear') {
      setLog(keyify(BANNER));
    } else {
      setLog((prev) => [...prev, ...echo, ...keyify(runCommand(cmd))]);
    }
    setHistory((prev) => [cmd, ...prev].slice(0, 40));
    setHistIndex(-1);
    setValue('');
  }, []);

  function onKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit(value);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const next = Math.min(histIndex + 1, history.length - 1);
      setHistIndex(next);
      setValue(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!history.length) return;
      const next = histIndex - 1;
      if (next < 0) {
        setHistIndex(-1);
        setValue('');
      } else {
        setHistIndex(next);
        setValue(history[next]);
      }
    }
  }

  return (
    <>
      <button
        type="button"
        className={`pp-term-launcher${open ? ' pp-term-launcher--active' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close developer terminal' : 'Open developer terminal'}
        aria-expanded={open}
        title="Developer terminal"
      >
        <span className="pp-term-launcher-prompt" aria-hidden="true">&gt;_</span>
        <span className="pp-term-launcher-label">Terminal</span>
      </button>

      {open ? (
        <div
          className="pp-term"
          role="dialog"
          aria-label="Developer terminal"
        >
          <div className="pp-term-head">
            <span className="pp-term-title">
              <Icon name="code" size={16} /> developer-terminal
            </span>
            <button
              type="button"
              className="pp-icon-btn pp-term-close"
              aria-label="Close terminal"
              onClick={() => setOpen(false)}
            >
              <Icon name="close" size={16} />
            </button>
          </div>

          <div className="pp-term-log" ref={logRef} tabIndex={0}>
            {log.map((entry) =>
              entry.href ? (
                <a
                  key={entry.id}
                  className={`pp-term-line pp-term-line--${entry.kind}`}
                  href={entry.href}
                  target={entry.external ? '_blank' : undefined}
                  rel={entry.external ? 'noopener noreferrer' : undefined}
                  download={entry.kind === 'link' && !entry.external ? '' : undefined}
                >
                  {entry.text}
                  {entry.external ? <Icon name="external" size={12} /> : null}
                </a>
              ) : (
                <div key={entry.id} className={`pp-term-line pp-term-line--${entry.kind}`}>
                  {entry.text}
                </div>
              ),
            )}
          </div>

          <div className="pp-term-chips" aria-hidden="false">
            {suggestions.map((c) => (
              <button
                key={c}
                type="button"
                className="pp-term-chip"
                onClick={() => submit(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="pp-term-input-row">
            <span className="pp-term-caret" aria-hidden="true">&gt;</span>
            <input
              ref={inputRef}
              className="pp-term-input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="type a command…"
              aria-label="Terminal command input"
              autoComplete="off"
              spellCheck="false"
            />
          </div>
        </div>
      ) : null}
    </>
  );
}

export default TerminalLauncher;
