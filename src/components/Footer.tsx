import { MouseEvent } from 'react';

interface FooterProps {
  onNavigate: (path: string, hash?: string) => void;
}

const FOOTER_LINKS = [
  { label: 'Checker', path: '/', hash: '#checker' },
  { label: 'Use Cases', path: '/', hash: '#use-cases' },
  { label: 'How It Works', path: '/', hash: '#how-it-works' },
  { label: 'Features', path: '/', hash: '#features' },
  { label: 'Customer Reviews', path: '/customer-reviews/' },
  { label: 'Blog', path: '/blog/' },
  { label: 'FAQ', path: '/', hash: '#faq' },
];

export function Footer({ onNavigate }: FooterProps) {
  const handleClick = (
    event: MouseEvent<HTMLAnchorElement>,
    path: string,
    hash?: string
  ) => {
    event.preventDefault();
    onNavigate(path, hash);
  };

  return (
    <footer className="bg-surface border-t border-line py-14">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 pb-10 border-b border-line">
          <div className="space-y-2 max-w-sm">
            <a
              href="/"
              onClick={(e) => handleClick(e, '/')}
              className="text-lg font-bold tracking-tight text-ink"
            >
              Indexing Intelligence
            </a>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Bulk Google index verification powered by the read-only Search Console URL Inspection API and XML sitemap parsing.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-x-7 gap-y-3 text-sm font-medium text-ink-secondary"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.hash ? `/${link.hash}` : link.path}
                onClick={(e) => handleClick(e, link.path, link.hash)}
                className="hover:text-ink transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-ink-muted">
          <p>© 2026 Indexing Intelligence. All rights reserved.</p>
          <p>Read-only Google Search Console integration</p>
        </div>
      </div>
    </footer>
  );
}
