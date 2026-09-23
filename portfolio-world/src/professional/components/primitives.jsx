// ---------------------------------------------------------------------------
// Reusable UI primitives for the Professional Portfolio.
// All icons are inline SVG (no icon dependency). Animations are CSS-based.
// ---------------------------------------------------------------------------

import { useEffect, useRef, useState } from 'react';
import { Link } from '../runtime';
import { config } from '../data';

const PATHS = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5z',
  folder: 'M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z',
  briefcase: 'M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2h4a1 1 0 011 1v10a1 1 0 01-1 1H5a1 1 0 01-1-1V8a1 1 0 011-1zm2 0h2V5h-2z',
  trophy: 'M7 4h10v3a5 5 0 01-10 0zM5 5h2v2a3 3 0 01-3-3V5zm14 0h-2v2a3 3 0 003-3V5zM10 13h4l1 5H9zM8 19h8v2H8z',
  badge: 'M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9L9.5 8z',
  award: 'M12 3a6 6 0 100 12 6 6 0 000-12zM9 14l-1 7 4-2 4 2-1-7',
  code: 'M9 7l-5 5 5 5M15 7l5 5-5 5',
  cap: 'M12 4L2 9l10 5 10-5zM6 11v4c0 1 2.7 2.5 6 2.5s6-1.5 6-2.5v-4',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  phone: 'M7 3l3 4-2 2a12 12 0 005 5l2-2 4 3-2 3a15 15 0 01-13-13z',
  linkedin: 'M6 9h3v11H6zM7.5 4a1.8 1.8 0 110 3.6A1.8 1.8 0 017.5 4zM12 9h3v1.6c.6-1 1.8-1.8 3.2-1.8 2.4 0 3.8 1.6 3.8 4.6V20h-3v-5.6c0-1.6-.6-2.5-1.9-2.5s-2.1.9-2.1 2.5V20h-3z',
  github: 'M12 2a10 10 0 00-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.4-2.2-.2-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 015 0c1.9-1.3 2.7-1 2.7 1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.8-4.6 5 .3.3.6.9.6 1.9v2.8c0 .3.2.6.7.5A10 10 0 0012 2z',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  write: 'M4 4h16v12H8l-4 4zM8 8h8M8 11h6',
  download: 'M12 3v12m0 0l-4-4m4 4l4-4M4 21h16',
  sun: 'M12 5V3m0 18v-2m7-7h2M3 12h2m12.5-5.5l1.5-1.5M5 19l1.5-1.5m11 0L19 19M5 5l1.5 1.5M12 8a4 4 0 100 8 4 4 0 000-8z',
  moon: 'M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z',
  external: 'M14 4h6v6m0-6l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5',
  arrowLeft: 'M20 12H4m0 0l6-6m-6 6l6 6',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zm5.5 12.5L21 21',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 13l4 4L19 7',
  star: 'M12 3l2.6 6 6.4.6-4.8 4.3 1.4 6.3L12 16.9 6.4 20.2l1.4-6.3L3 9.6 9.4 9z',
  pin: 'M12 21s7-6.3 7-11a7 7 0 10-14 0c0 4.7 7 11 7 11zm0-8.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z',
  fire: 'M12 3s5 4 5 8a5 5 0 11-10 0c0-1.5.7-2.7 1.5-3.5 0 1.5.8 2.5 2 2.5 1.5 0 1.5-3 1.5-7z',
};

export function Icon({ name, size = 20, className, strokeWidth = 1.7 }) {
  const d = PATHS[name] ?? PATHS.grid;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} />
    </svg>
  );
}

export function Card({ as: Tag = 'div', className = '', children, hover = true, ...rest }) {
  return (
    <Tag className={`pp-card${hover ? ' pp-card--hover' : ''} ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  );
}

export function Badge({ children, tone = 'default', className = '' }) {
  return <span className={`pp-badge pp-badge--${tone} ${className}`.trim()}>{children}</span>;
}

export function Button({ as, href, variant = 'primary', icon, children, className = '', external, ...rest }) {
  const classes = `pp-btn pp-btn--${variant} ${className}`.trim();
  const inner = (
    <>
      {icon ? <Icon name={icon} size={16} /> : null}
      <span>{children}</span>
    </>
  );
  if (href) {
    return (
      <a
        className={classes}
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        {...rest}
      >
        {inner}
        {external ? <Icon name="external" size={14} /> : null}
      </a>
    );
  }
  const Tag = as || 'button';
  return (
    <Tag className={classes} {...rest}>
      {inner}
    </Tag>
  );
}

export function SectionHeader({ eyebrow, title, description, action }) {
  return (
    <header className="pp-section-header">
      <div>
        {eyebrow ? <div className="pp-eyebrow">{eyebrow}</div> : null}
        <h2 className="pp-section-title">{title}</h2>
        {description ? <p className="pp-section-desc">{description}</p> : null}
      </div>
      {action ? <div className="pp-section-action">{action}</div> : null}
    </header>
  );
}

// Animated number count-up (respects reduced motion).
export function CountUp({ value, decimals = 0, suffix = '', duration = 900 }) {
  const [display, setDisplay] = useState(0);
  const frame = useRef(null);

  useEffect(() => {
    const reduce =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setDisplay(value);
      return undefined;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [value, duration]);

  return <span>{display.toFixed(decimals)}{suffix}</span>;
}

export function StatCard({ stat, index = 0 }) {
  return (
    <Card className="pp-stat" style={{ '--i': index }}>
      <div className="pp-stat-icon">
        <Icon name={stat.icon} size={20} />
      </div>
      <div className="pp-stat-value">
        <CountUp value={stat.value} decimals={stat.decimals ?? 0} suffix={stat.suffix ?? ''} />
      </div>
      <div className="pp-stat-label">{stat.label}</div>
    </Card>
  );
}

export function ProfileCard({ personal, compact = false }) {
  const initials = personal.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('');
  return (
    <Card className={`pp-profile-card${compact ? ' pp-profile-card--compact' : ''}`} hover={false}>
      <div className="pp-avatar" aria-hidden="true">
        {personal.avatar ? <img src={personal.avatar} alt="" /> : <span>{initials}</span>}
      </div>
      <div className="pp-profile-meta">
        <div className="pp-profile-name">{personal.name}</div>
        <div className="pp-profile-role">{personal.role}</div>
        {!compact && (
          <div className="pp-profile-facts">
            <span><Icon name="cap" size={14} /> {personal.degree}</span>
            <span><Icon name="pin" size={14} /> {personal.location}</span>
          </div>
        )}
        <span className="pp-status">
          <i className="pp-status-dot" /> {personal.availabilityLabel}
        </span>
      </div>
    </Card>
  );
}

export function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      className="pp-theme-toggle"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      <Icon name={isDark ? 'sun' : 'moon'} size={18} />
    </button>
  );
}

export function ResumeButton({ variant = 'primary', label = 'Download Resume', className = '' }) {
  return (
    <Button
      as="a"
      href={config.resumePath}
      download
      variant={variant}
      icon="download"
      className={className}
    >
      {label}
    </Button>
  );
}

export function SocialLinks({ links, variant = 'ghost', className = '' }) {
  return (
    <div className={`pp-social ${className}`.trim()}>
      {links.map((link) => (
        <a
          key={link.id}
          className={`pp-social-link pp-btn--${variant}`}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.label}
          title={link.label}
        >
          <Icon name={link.icon} size={18} />
          <span className="pp-social-label">{link.label}</span>
        </a>
      ))}
    </div>
  );
}

// Wrapper that triggers a subtle page-transition animation on route change.
export function PageTransition({ routeKey, children }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    setShown(false);
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [routeKey]);
  return (
    <div className={`pp-page${shown ? ' pp-page--in' : ''}`} key={routeKey}>
      {children}
    </div>
  );
}

export function Placeholder({ children = 'Not available' }) {
  return <span className="pp-placeholder" title="Configurable placeholder">{children}</span>;
}

export function DataValue({ value, suffix = '' }) {
  if (value === null || value === undefined || value === '') {
    return <Placeholder />;
  }
  return <span>{value}{suffix}</span>;
}

export { Link };
