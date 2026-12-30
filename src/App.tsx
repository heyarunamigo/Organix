import { useState, useRef, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { IndexCheckerWorkbench, GscStatus } from './components/IndexCheckerWorkbench';
import { UseCasesSection } from './components/UseCasesSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { FeaturesSection } from './components/FeaturesSection';
import { ComparisonSection } from './components/ComparisonSection';
import { FaqSection } from './components/FaqSection';
import { CustomerReviewsPage } from './components/CustomerReviewsPage';
import { BlogPage } from './components/BlogPage';
import { Footer } from './components/Footer';
import { BLOG_POSTS } from './data/blogData';

function normalizePath(pathname: string): string {
  if (pathname === '/customer-reviews') return '/customer-reviews/';
  if (pathname === '/blog') return '/blog/';
  if (pathname.startsWith('/blog/') && !pathname.endsWith('/')) return `${pathname}/`;
  return pathname || '/';
}

function getBlogSlug(pathname: string): string | null {
  if (!pathname.startsWith('/blog/') || pathname === '/blog/') return null;
  return pathname.slice('/blog/'.length).replace(/\/$/, '') || null;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [urls, setUrls] = useState('');
  const [gscStatus, setGscStatus] = useState<GscStatus | null>(null);
  const [isRefreshingStatus, setIsRefreshingStatus] = useState(false);
  const [hasResults, setHasResults] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const checkerSectionRef = useRef<HTMLElement | null>(null);

  // Normalize missing trailing slashes on initial visit & listen for back/forward
  useEffect(() => {
    const normalized = normalizePath(window.location.pathname);
    if (window.location.pathname !== normalized) {
      window.history.replaceState(null, '', `${normalized}${window.location.search}${window.location.hash}`);
    }

    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep page <title>, meta description, and canonical synced per route
  useEffect(() => {
    const setMeta = (selector: string, attr: string, value: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };

    const blogSlug = getBlogSlug(currentPath);

    if (currentPath === '/customer-reviews/') {
      const title = 'Customer Reviews – Indexing Intelligence';
      const desc =
        'Read how SEO agencies, e-commerce teams, SaaS operators, and migration engineers use Indexing Intelligence for bulk Google index checks.';
      document.title = title;
      setMeta('meta[name="description"]', 'content', desc);
      setMeta('meta[property="og:title"]', 'content', title);
      setMeta('meta[property="og:description"]', 'content', desc);
      setMeta('meta[property="og:url"]', 'content', 'https://ignitehub.best/customer-reviews/');
      setMeta('link[rel="canonical"]', 'href', 'https://ignitehub.best/customer-reviews/');
    } else if (currentPath === '/blog/') {
      const title = 'Blog – Technical SEO & GEO Guides | Indexing Intelligence';
      const desc =
        'Actionable guides on fixing crawled-not-indexed pages, auditing XML sitemaps, and optimizing websites for Google and AI search engines.';
      document.title = title;
      setMeta('meta[name="description"]', 'content', desc);
      setMeta('meta[property="og:title"]', 'content', title);
      setMeta('meta[property="og:description"]', 'content', desc);
      setMeta('meta[property="og:url"]', 'content', 'https://ignitehub.best/blog/');
      setMeta('link[rel="canonical"]', 'href', 'https://ignitehub.best/blog/');
    } else if (blogSlug) {
      const post = BLOG_POSTS.find((p) => p.slug === blogSlug);
      if (post) {
        const title = `${post.title} – Indexing Intelligence`;
        const canonical = `https://ignitehub.best/blog/${post.slug}/`;
        document.title = title;
        setMeta('meta[name="description"]', 'content', post.excerpt);
        setMeta('meta[property="og:title"]', 'content', title);
        setMeta('meta[property="og:description"]', 'content', post.excerpt);
        setMeta('meta[property="og:url"]', 'content', canonical);
        setMeta('link[rel="canonical"]', 'href', canonical);
      }
    } else {
      const title = 'Indexing Intelligence – Bulk Google Index Checker';
      const desc =
        'Inspect up to 2,000 URLs at once via the official Google Search Console API. Parse XML sitemaps, run live site: checks, and export clean CSV reports.';
      document.title = title;
      setMeta('meta[name="description"]', 'content', desc);
      setMeta('meta[property="og:title"]', 'content', title);
      setMeta('meta[property="og:description"]', 'content', desc);
      setMeta('meta[property="og:url"]', 'content', 'https://ignitehub.best/');
      setMeta('link[rel="canonical"]', 'href', 'https://ignitehub.best/');
    }
  }, [currentPath]);

  const fetchGscStatus = useCallback(async () => {
    setIsRefreshingStatus(true);
    try {
      const res = await fetch('/api/gsc-connection');
      const data = await res.json();
      setGscStatus(data);
    } catch (e) {
      console.error('Failed to fetch GSC status', e);
    } finally {
      setIsRefreshingStatus(false);
    }
  }, []);

  useEffect(() => {
    fetchGscStatus();
  }, [fetchGscStatus]);

  const navigate = useCallback((path: string, hash?: string) => {
    const normalized = normalizePath(path);
    const targetUrl = hash ? `${normalized}${hash}` : normalized;

    if (window.location.pathname !== normalized) {
      window.history.pushState(null, '', targetUrl);
      setCurrentPath(normalized);
    } else if (hash) {
      window.history.replaceState(null, '', targetUrl);
    }

    if (hash) {
      setTimeout(() => {
        const targetEl = document.querySelector(hash);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const scrollToChecker = useCallback(() => {
    if (currentPath !== '/') {
      window.history.pushState(null, '', '/#checker');
      setCurrentPath('/');
      setTimeout(() => {
        checkerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        textareaRef.current?.focus({ preventScroll: true });
      }, 120);
      return;
    }

    checkerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      textareaRef.current?.focus({ preventScroll: true });
    }, 450);
  }, [currentPath]);

  const handleLoadSampleUrls = useCallback(
    (sampleUrls: string[]) => {
      setUrls(sampleUrls.join('\n'));
      scrollToChecker();
    },
    [scrollToChecker]
  );

  const isReviewsPage = currentPath === '/customer-reviews/';
  const isBlogSection = currentPath === '/blog/' || currentPath.startsWith('/blog/');
  const activeBlogSlug = getBlogSlug(currentPath);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-canvas text-ink">
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onJumpToChecker={scrollToChecker}
      />

      <main className="flex-grow">
        {isReviewsPage ? (
          <CustomerReviewsPage onJumpToChecker={scrollToChecker} />
        ) : isBlogSection ? (
          <BlogPage
            activeSlug={activeBlogSlug}
            onSelectPost={(slug) => navigate(`/blog/${slug}/`)}
            onBackToList={() => navigate('/blog/')}
            onJumpToChecker={scrollToChecker}
          />
        ) : (
          <>
            {/* Hero + Primary Tool Workbench */}
            <section
              id="checker"
              ref={checkerSectionRef}
              className="pt-14 pb-20 md:pt-20 md:pb-24 px-6 scroll-mt-16"
            >
              <div className="max-w-6xl mx-auto">
                <div className="max-w-3xl mb-10 md:mb-12">
                  <p className="text-sm font-medium text-accent mb-4">
                    Free Technical SEO Tool
                  </p>
                  <h1 className="text-[clamp(2.25rem,4.2vw,3.6rem)] font-bold tracking-tight text-ink text-balance leading-[1.08] mb-5">
                    {hasResults
                      ? 'Bulk Google Indexing Report'
                      : 'Check Google indexing status for up to 2,000 URLs at once.'}
                  </h1>
                  <p className="text-base md:text-lg text-ink-secondary leading-relaxed max-w-2xl">
                    {hasResults
                      ? 'Review live status verdicts, filter excluded pages, verify questionable URLs with site: search, and export a clean CSV for your team.'
                      : 'Paste a URL list or import an XML sitemap to verify live Search Console verdicts, spot accidental noindex blocks, and export remediation-ready CSV reports.'}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-ink-muted">
                    <span>Official Search Console API</span>
                    <span aria-hidden="true">·</span>
                    <span>XML sitemap &amp; index parser</span>
                    <span aria-hidden="true">·</span>
                    <span>Live site: double-check</span>
                    <span aria-hidden="true">·</span>
                    <span>Read-only permissions</span>
                  </div>
                </div>

                <IndexCheckerWorkbench
                  urls={urls}
                  setUrls={setUrls}
                  gscStatus={gscStatus}
                  onRefreshGscStatus={fetchGscStatus}
                  isRefreshingStatus={isRefreshingStatus}
                  textareaRef={textareaRef}
                  onResultsChange={(count) => setHasResults(count > 0)}
                />

                {/* Adjacent factual highlights row */}
                <div className="mt-10 pt-8 border-t border-line grid grid-cols-2 lg:grid-cols-4 gap-8">
                  <div>
                    <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">2,000</p>
                    <p className="text-xs text-ink-secondary mt-1">URLs checked per batch run</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">Read-Only</p>
                    <p className="text-xs text-ink-secondary mt-1">GSC Viewer scope with zero edits</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">6 Columns</p>
                    <p className="text-xs text-ink-secondary mt-1">Exported cleanly in every CSV</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">Direct API</p>
                    <p className="text-xs text-ink-secondary mt-1">Plus fallback noindex &amp; site: checks</p>
                  </div>
                </div>
              </div>
            </section>

            <UseCasesSection onLoadSampleUrls={handleLoadSampleUrls} />

            <HowItWorksSection
              gscStatus={gscStatus}
              onRefreshGscStatus={fetchGscStatus}
              isRefreshingStatus={isRefreshingStatus}
            />

            <FeaturesSection />

            <ComparisonSection onJumpToChecker={scrollToChecker} />

            <FaqSection />
          </>
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
