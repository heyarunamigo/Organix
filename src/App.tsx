import { useState, useRef, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { IndexCheckerWorkbench, GscStatus } from './components/IndexCheckerWorkbench';
import { UseCasesSection } from './components/UseCasesSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { FeaturesSection } from './components/FeaturesSection';
import { ComparisonSection } from './components/ComparisonSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';

export default function App() {
  const [urls, setUrls] = useState('');
  const [gscStatus, setGscStatus] = useState<GscStatus | null>(null);
  const [isRefreshingStatus, setIsRefreshingStatus] = useState(false);
  const [hasResults, setHasResults] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const checkerSectionRef = useRef<HTMLElement | null>(null);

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

  const scrollToChecker = useCallback(() => {
    checkerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      textareaRef.current?.focus({ preventScroll: true });
    }, 450);
  }, []);

  const handleLoadSampleUrls = useCallback(
    (sampleUrls: string[]) => {
      setUrls(sampleUrls.join('\n'));
      scrollToChecker();
    },
    [scrollToChecker]
  );

  return (
    <div id="top" className="min-h-screen flex flex-col bg-canvas text-ink">
      <Navbar onJumpToChecker={scrollToChecker} />

      <main className="flex-grow">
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
                <span>XML sitemap & index parser</span>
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
      </main>

      <Footer />
    </div>
  );
}
