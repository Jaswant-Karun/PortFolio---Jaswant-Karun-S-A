// ---------------------------------------------------------------------------
// Lightweight runtime for the Professional Portfolio:
//   • A dependency-free router built on the History API (back/forward works).
//   • A dark/light theme hook persisted to localStorage.
//   • A reduced-motion hook that respects the user's OS preference.
//
// Kept isolated so the Game Portfolio is untouched.
// ---------------------------------------------------------------------------

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

const BASE = '/professional';
const DEFAULT_PATH = `${BASE}/dashboard`;

function normalize(path) {
  if (!path || !path.startsWith(BASE)) return DEFAULT_PATH;
  return path.replace(/\/+$/, '') || DEFAULT_PATH;
}

const RouterContext = createContext({
  path: DEFAULT_PATH,
  navigate: () => {},
  back: () => {},
  canGoBack: false,
});

export function RouterProvider({ children, onExit }) {
  const initialPath = normalize(window.location.pathname);
  const [path, setPath] = useState(initialPath);
  const [canGoBack, setCanGoBack] = useState(false);

  // In-app navigation stack so the topbar "back" button can tell whether there
  // is a previous page to return to (vs. exiting back to the lobby).
  const stackRef = useRef([initialPath]);
  const indexRef = useRef(0);

  const syncCanGoBack = useCallback(() => {
    setCanGoBack(indexRef.current > 0);
  }, []);

  // Reflect the dashboard route in the URL when the professional view mounts.
  useEffect(() => {
    const current = normalize(window.location.pathname);
    if (window.location.pathname !== current) {
      window.history.replaceState({ pp: true, idx: 0 }, '', current);
    }
    setPath(current);
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
    const next = normalize(to);
    if (next === window.location.pathname) {
      setPath(next);
      return;
    }
    if (replace) {
      window.history.replaceState({ pp: true, idx: indexRef.current }, '', next);
      stackRef.current[indexRef.current] = next;
    } else {
      // Drop any forward entries, then push the new route onto the stack.
      stackRef.current = stackRef.current.slice(0, indexRef.current + 1);
      stackRef.current.push(next);
      indexRef.current += 1;
      window.history.pushState({ pp: true, idx: indexRef.current }, '', next);
    }
    setPath(next);
    syncCanGoBack();
    window.scrollTo?.({ top: 0 });
  }, [syncCanGoBack]);

  // Browser-style back: returns to the previous in-app page when there is one,
  // otherwise hands off to the lobby (onExit).
  const back = useCallback(() => {
    if (indexRef.current > 0) window.history.back();
    else onExit?.();
  }, [onExit]);

  // Browser back/forward. Leaving the /professional tree returns to the lobby.
  useEffect(() => {
    function onPop() {
      const loc = window.location.pathname;
      if (!loc.startsWith(BASE)) {
        onExit?.();
        return;
      }
      const next = normalize(loc);
      setPath(next);
      const idx = window.history.state?.idx;
      if (typeof idx === 'number' && idx >= 0) {
        indexRef.current = idx;
        stackRef.current[idx] = next;
      } else {
        const found = stackRef.current.lastIndexOf(next);
        indexRef.current = found >= 0 ? found : 0;
      }
      syncCanGoBack();
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [onExit, syncCanGoBack]);

  const value = useMemo(
    () => ({ path, navigate, back, canGoBack }),
    [path, navigate, back, canGoBack],
  );
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  return useContext(RouterContext);
}

// Anchor-like link that drives the History API router.
export function Link({ to, children, className, activeClassName, onClick, ...rest }) {
  const { path, navigate } = useRouter();
  const target = normalize(to);
  const current = normalize(path);
  // Active on an exact match or on a child route (e.g. project case studies).
  const isActive = current === target || current.startsWith(`${target}/`);
  const classes = [className, isActive ? activeClassName : ''].filter(Boolean).join(' ');
  return (
    <a
      href={to}
      className={classes}
      aria-current={isActive ? 'page' : undefined}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

const THEME_KEY = 'pp.theme';

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      /* storage unavailable */
    }
    return 'dark'; // Dark mode is the default.
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* storage unavailable */
    }
  }, [theme]);

  const toggleTheme = useCallback(
    () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    [],
  );

  return { theme, setTheme, toggleTheme };
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e) => setReduced(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  return reduced;
}

// Scroll-reveal helper used for card/timeline entrance animations.
export function useReveal() {
  const [ref, setRef] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref) return undefined;
    if (typeof IntersectionObserver !== 'function') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    observer.observe(ref);
    return () => observer.disconnect();
  }, [ref]);

  return [setRef, visible];
}

export { BASE, DEFAULT_PATH, normalize };
