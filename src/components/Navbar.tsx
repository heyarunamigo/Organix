import { useState, MouseEvent } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string, hash?: string) => void;
  onJumpToChecker: () => void;
}

const NAV_ITEMS = [
  { label: 'Checker', path: '/', hash: '#checker' },
  { label: 'Use Cases', path: '/', hash: '#use-cases' },
  { label: 'Features', path: '/', hash: '#features' },
  { label: 'Customer Reviews', path: '/customer-reviews/' },
  { label: 'Blog', path: '/blog/' },
];

export function Navbar({ currentPath, onNavigate, onJumpToChecker }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    path: string,
    hash?: string
  ) => {
    event.preventDefault();
    setMobileOpen(false);
    onNavigate(path, hash);
  };

  const isActive = (path: string, hash?: string) => {
    if (hash) return false;
    if (path === '/blog/') return currentPath.startsWith('/blog');
    return currentPath === path;
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-sm border-b border-line">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="text-base md:text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0"
        >
          Indexing Intelligence
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-ink-secondary"
        >
          {NAV_ITEMS.map((item) => {
            const href = item.hash ? `/${item.hash}` : item.path;
            const active = isActive(item.path, item.hash);
            return (
              <a
                key={item.label}
                href={href}
                onClick={(e) => handleLinkClick(e, item.path, item.hash)}
                className={`transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b ${
                  active
                    ? 'text-ink border-ink'
                    : 'border-transparent hover:text-ink hover:border-ink'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onJumpToChecker}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Check URLs
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-line text-ink hover:bg-surface-muted transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-line bg-surface px-6 py-4">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const href = item.hash ? `/${item.hash}` : item.path;
              const active = isActive(item.path, item.hash);
              return (
                <a
                  key={item.label}
                  href={href}
                  onClick={(e) => handleLinkClick(e, item.path, item.hash)}
                  className={`py-2.5 text-sm font-medium border-b border-line/60 last:border-b-0 ${
                    active ? 'text-accent' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onJumpToChecker();
              }}
              className="mt-3 w-full py-2.5 px-4 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors cursor-pointer"
            >
              Check URLs
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
