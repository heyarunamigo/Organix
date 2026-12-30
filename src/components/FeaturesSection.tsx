import { FileSpreadsheet, Globe, Search, ShieldCheck } from 'lucide-react';
import { STATUS_REFERENCE } from '../data/homepageContent';

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 md:py-28 border-t border-line bg-surface">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-medium text-accent mb-3">Features</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-ink text-balance leading-[1.15]">
            Everything technical SEOs need to diagnose indexation fast
          </h2>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Primary wide feature card */}
          <div className="lg:col-span-2 bg-canvas border border-line rounded-xl p-6 md:p-8 flex flex-col justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <div className="flex items-center gap-2 text-ink">
                <ShieldCheck className="w-5 h-5 text-accent" />
                <h3 className="text-xl font-bold tracking-tight">
                  Official Search Console URL Inspection
                </h3>
              </div>
              <p className="text-[15px] text-ink-secondary leading-relaxed">
                Automatically matches each submitted URL to the most specific domain or URL-prefix property in your Search Console account, then returns Google’s own verdict, indexing state, mobile usability, and last crawl date.
              </p>
            </div>

            {/* Clean inline inspection response schema preview */}
            <div className="bg-surface border border-line rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-line flex items-center justify-between text-xs text-ink-muted">
                <span className="font-mono">urlInspection.index.inspect</span>
                <span>Read-only response</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line text-sm">
                <div className="p-4">
                  <p className="text-xs text-ink-muted mb-1">Verdict</p>
                  <p className="font-semibold text-status-indexed">PASS</p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-ink-muted mb-1">Coverage</p>
                  <p className="font-semibold text-ink">Valid</p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-ink-muted mb-1">Last Crawl</p>
                  <p className="font-mono text-xs font-medium text-ink tabular-nums pt-0.5">
                    2026-12-27
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-ink-muted mb-1">Mobile Usable</p>
                  <p className="font-semibold text-ink">Yes</p>
                </div>
              </div>
            </div>
          </div>

          {/* Side stacked card: Sitemap parsing */}
          <div className="bg-canvas border border-line rounded-xl p-6 md:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-ink">
                <Globe className="w-5 h-5 text-accent" />
                <h3 className="text-lg font-bold tracking-tight">
                  XML Sitemap & Index Import
                </h3>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Paste a single XML sitemap to extract all page URLs immediately, or drop in a sitemap_index.xml file to inspect child sitemaps cleanly without writing a script.
              </p>
            </div>
            <div className="pt-4 border-t border-line font-mono text-xs text-ink-muted space-y-1.5">
              <p className="truncate">/sitemap_index.xml</p>
              <p className="truncate text-ink">&rarr; /post-sitemap.xml</p>
              <p className="truncate text-ink">&rarr; /product-sitemap.xml</p>
            </div>
          </div>

          {/* Bottom left: Live site: verification */}
          <div className="bg-canvas border border-line rounded-xl p-6 md:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-ink">
                <Search className="w-5 h-5 text-accent" />
                <h3 className="text-lg font-bold tracking-tight">
                  Live site: Double-Check
                </h3>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Question a status? Trigger an exact <span className="font-mono text-xs text-ink">site:url</span> verification directly inside any table row to check whether the URL surfaces in public Google results.
              </p>
            </div>
            <div className="pt-4 border-t border-line text-xs text-ink-muted">
              Ideal for newly published pages and post-fix spot checks.
            </div>
          </div>

          {/* Bottom middle: CSV export */}
          <div className="bg-canvas border border-line rounded-xl p-6 md:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-ink">
                <FileSpreadsheet className="w-5 h-5 text-accent" />
                <h3 className="text-lg font-bold tracking-tight">
                  Filtered CSV Exports
                </h3>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Isolate excluded URLs with instant status filters and download a spreadsheet-ready CSV containing six structured columns for Jira tickets, Looker Studio, or client decks.
              </p>
            </div>
            <div className="pt-4 border-t border-line text-xs text-ink-muted">
              URL · Status · Action · Last Crawl · Coverage · Mobile Usable
            </div>
          </div>

          {/* Bottom right: Noindex / HTTP signal checks */}
          <div className="bg-canvas border border-line rounded-xl p-6 md:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <h3 className="text-lg font-bold tracking-tight text-ink">
                Meta Robots & Header Inspection
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Even before your Search Console property is added, fallback checks inspect live HTTP status codes, <span className="font-mono text-xs text-ink">noindex</span> meta tags, and <span className="font-mono text-xs text-ink">X-Robots-Tag</span> headers.
              </p>
            </div>
            <div className="pt-4 border-t border-line text-xs text-ink-muted">
              Catches accidental staging blocks before launch day.
            </div>
          </div>
        </div>

        {/* Status Reference Table */}
        <div className="mt-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h3 className="text-xl font-bold tracking-tight text-ink">
                Index status diagnostics reference
              </h3>
              <p className="text-sm text-ink-secondary mt-1">
                How to interpret each verdict returned in your report and what to fix first.
              </p>
            </div>
          </div>

          <div className="border border-line rounded-xl overflow-hidden bg-surface">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-canvas border-b border-line">
                  <tr>
                    <th className="px-5 py-3.5 text-xs font-semibold text-ink">Status Verdict</th>
                    <th className="px-5 py-3.5 text-xs font-semibold text-ink">What It Means</th>
                    <th className="px-5 py-3.5 text-xs font-semibold text-ink">Recommended Next Step</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {STATUS_REFERENCE.map((row) => (
                    <tr key={row.status} className="hover:bg-canvas/60 transition-colors">
                      <td className="px-5 py-4 font-semibold whitespace-nowrap">
                        <span
                          className={
                            row.tone === 'indexed'
                              ? 'text-status-indexed'
                              : row.tone === 'error'
                              ? 'text-status-error'
                              : 'text-status-warning'
                          }
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-ink-secondary leading-relaxed">
                        {row.meaning}
                      </td>
                      <td className="px-5 py-4 text-ink-secondary leading-relaxed">
                        {row.action}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
