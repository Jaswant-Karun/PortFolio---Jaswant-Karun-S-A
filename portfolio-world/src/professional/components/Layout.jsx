// ---------------------------------------------------------------------------
// Dashboard shell: sidebar + topbar + responsive mobile navigation.
// ---------------------------------------------------------------------------

import { useEffect } from 'react';
import { Link, useRouter } from '../runtime';
import { navItems, personal, config, socialLinks } from '../data';
import { Icon, ResumeButton, ThemeToggle } from './primitives';

function initials(name) {
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('');
}

function NavList({ onNavigate }) {
  return (
    <nav className="pp-nav" aria-label="Primary">
      <ul>
        {navItems.map((item) => (
          <li key={item.path}>
            <Link
              to={item.path}
              className="pp-nav-link"
              activeClassName="pp-nav-link--active"
              onClick={onNavigate}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Sidebar({ theme, onToggleTheme, onExit, onNavigate }) {
  const github = socialLinks.find((l) => l.id === 'github');
  const linkedin = socialLinks.find((l) => l.id === 'linkedin');
  return (
    <aside className="pp-sidebar">
      <div className="pp-sidebar-head">
        <div className="pp-avatar pp-avatar--sm" aria-hidden="true">
          {personal.avatar ? <img src={personal.avatar} alt="" /> : <span>{initials(personal.name)}</span>}
        </div>
        <div className="pp-sidebar-id">
          <strong>{personal.name}</strong>
          <span>{personal.headline}</span>
        </div>
      </div>

      <NavList onNavigate={onNavigate} />

      <div className="pp-sidebar-foot">
        <ResumeButton variant="primary" className="pp-sidebar-resume" />
        <div className="pp-sidebar-links">
          {linkedin ? (
            <a href={linkedin.href} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <Icon name="linkedin" size={18} />
            </a>
          ) : null}
          {github ? (
            <a href={github.href} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <Icon name="github" size={18} />
            </a>
          ) : null}
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
        {onExit ? (
          <button type="button" className="pp-exit" onClick={onExit}>
            <Icon name="arrowLeft" size={16} /> <span>Exit to lobby</span>
          </button>
        ) : null}
      </div>
    </aside>
  );
}

export function Topbar({ item, theme, onToggleTheme, onOpenMobile, onBack }) {
  const github = socialLinks.find((l) => l.id === 'github');
  return (
    <header className="pp-topbar">
      {onBack ? (
        <button
          type="button"
          className="pp-icon-btn pp-topbar-back"
          aria-label="Go back"
          title="Back"
          onClick={onBack}
        >
          <Icon name="arrowLeft" size={18} />
        </button>
      ) : null}
      <button
        type="button"
        className="pp-topbar-menu"
        aria-label="Open navigation"
        onClick={onOpenMobile}
      >
        <Icon name="menu" size={20} />
      </button>

      <div className="pp-topbar-title">
        <h1>{item?.title ?? 'Dashboard'}</h1>
        <div className="pp-breadcrumb">
          <span>Professional</span>
          <Icon name="arrowLeft" size={12} className="pp-breadcrumb-sep" />
          <span>{item?.crumb ?? 'Overview'}</span>
        </div>
      </div>

      <div className="pp-topbar-actions">
        <span className="pp-status pp-status--topbar">
          <i className="pp-status-dot" /> {personal.availabilityLabel}
        </span>
        {github ? (
          <a
            className="pp-icon-btn"
            href={github.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            title="GitHub"
          >
            <Icon name="github" size={18} />
          </a>
        ) : null}
        <ResumeButton variant="secondary" label="Resume" className="pp-topbar-resume" />
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <div className="pp-avatar pp-avatar--xs" aria-hidden="true">
          {personal.avatar ? <img src={personal.avatar} alt="" /> : <span>{initials(personal.name)}</span>}
        </div>
      </div>
    </header>
  );
}

export function MobileNavigation({ open, onClose, theme, onToggleTheme, onExit }) {
  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div className={`pp-mobile-nav${open ? ' pp-mobile-nav--open' : ''}`} aria-hidden={!open}>
      <div className="pp-mobile-backdrop" onClick={onClose} />
      <div className="pp-mobile-panel" role="dialog" aria-label="Navigation menu">
        <div className="pp-mobile-head">
          <span>Menu</span>
          <button type="button" className="pp-icon-btn" aria-label="Close menu" onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <NavList onNavigate={onClose} />
        <div className="pp-mobile-foot">
          <ResumeButton variant="primary" className="pp-sidebar-resume" />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          {onExit ? (
            <button type="button" className="pp-exit" onClick={onExit}>
              <Icon name="arrowLeft" size={16} /> <span>Exit to lobby</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function useActiveItem() {
  const { path } = useRouter();
  return navItems.find((item) => item.path === path) ?? navItems[0];
}

export { config };
