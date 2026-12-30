import { useState, useRef, useEffect, RefObject, Fragment } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from '@google/genai';
import {
  ArrowRight,
  Search,
  ExternalLink,
  RotateCcw,
  Copy,
  Check,
  Download,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';
import { SERVICE_ACCOUNT_EMAIL } from '../data/homepageContent';

export interface GscStatus {
  connected: boolean;
  properties: string[];
  email?: string;
  error?: string;
}

export interface CheckResult {
  url: string;
  status: string;
  action: string;
  lastCrawl: string;
  coverage: string;
  mobileUsable: string;
  realData?: boolean;
  deepVerified?: boolean;
  deepStatus?: string;
  deepReason?: string;
}

interface IndexCheckerWorkbenchProps {
  urls: string;
  setUrls: (value: string) => void;
  gscStatus: GscStatus | null;
  onRefreshGscStatus: () => void;
  isRefreshingStatus: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onResultsChange?: (count: number) => void;
}

const MAX_URLS = 2000;
const PAGE_SIZE = 20;

export function IndexCheckerWorkbench({
  urls,
  setUrls,
  gscStatus,
  onRefreshGscStatus,
  isRefreshingStatus,
  textareaRef,
  onResultsChange,
}: IndexCheckerWorkbenchProps) {
  const [domain, setDomain] = useState('');
  const [sitemap, setSitemap] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [isFetchingSitemap, setIsFetchingSitemap] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<CheckResult[]>([]);
  const [checkProgress, setCheckProgress] = useState(0);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [verifyingUrl, setVerifyingUrl] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const aiRef = useRef<GoogleGenAI | null>(null);

  useEffect(() => {
    if (!aiRef.current && process.env.GEMINI_API_KEY) {
      aiRef.current = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
  }, []);

  useEffect(() => {
    onResultsChange?.(results.length);
  }, [results.length, onResultsChange]);

  const urlList = urls.split('\n').filter((line) => line.trim());
  const urlCount = urlList.length;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SERVICE_ACCOUNT_EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleFetchSitemap = async () => {
    if (!sitemap.trim()) {
      setError('Enter a valid XML sitemap URL before fetching.');
      return;
    }

    setIsFetchingSitemap(true);
    setError(null);

    try {
      const response = await fetch('/api/fetch-sitemap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: sitemap.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch sitemap.');
      }

      if (data.isIndex) {
        setUrls(data.urls.join('\n'));
        setError(
          `Sitemap index detected (${data.urls.length} child sitemaps listed). Paste an individual child sitemap URL to extract its page URLs.`
        );
      } else {
        setUrls(data.urls.join('\n'));
        setResults([]);
        setCheckProgress(0);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to fetch sitemap.';
      setError(message);
    } finally {
      setIsFetchingSitemap(false);
    }
  };

  const handleStartCheck = async () => {
    const cleanedUrls = urls
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (!cleanedUrls.length) {
      setError('Enter at least one URL or import an XML sitemap to start checking.');
      textareaRef.current?.focus();
      return;
    }

    if (cleanedUrls.length > MAX_URLS) {
      setError(`Batch limit is ${MAX_URLS.toLocaleString()} URLs. Remove ${(cleanedUrls.length - MAX_URLS).toLocaleString()} lines and try again.`);
      return;
    }

    setIsChecking(true);
    setError(null);
    setResults([]);
    setCheckProgress(0);
    setStatusFilter('All');
    setSearchQuery('');
    setCurrentPage(1);

    const batchSize = 10;
    const accumulated: CheckResult[] = [];

    try {
      for (let i = 0; i < cleanedUrls.length; i += batchSize) {
        const batch = cleanedUrls.slice(i, i + batchSize);
        const fallbackBase = sitemap ? sitemap.split('/').slice(0, 3).join('/') : '';
        const response = await fetch('/api/check-urls', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            urls: batch,
            siteUrl: domain.trim() || fallbackBase,
          }),
        });

        if (!response.ok) {
          throw new Error('Request failed while inspecting URL batch.');
        }

        const data = await response.json();
        accumulated.push(...data.results);
        setResults([...accumulated]);
        setCheckProgress(
          Math.min(100, Math.round(((i + batch.length) / cleanedUrls.length) * 100))
        );
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected error.';
      setError(`An error occurred during the check: ${message}`);
    } finally {
      setIsChecking(false);
    }
  };

  const handleDeepVerify = async (targetUrl: string) => {
    if (!aiRef.current) {
      setError('Live site: verification is currently unavailable.');
      return;
    }

    setVerifyingUrl(targetUrl);
    try {
      const response = await aiRef.current.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `I need to verify if the URL "${targetUrl}" is indexed in Google Search.
        Step 1: Use Google Search to search for exactly "site:${targetUrl}".
        Step 2: If you see the result snippet for this specific URL, it is INDEXED.
        Step 3: If you see "Your search - site:${targetUrl} - did not match any documents", it is NOT_INDEXED.

        Answer with "INDEXED" or "NOT_INDEXED" and explain exactly what you saw in the search results.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const text = response.text || '';
      const isIndexed = text.includes('INDEXED') && !text.includes('NOT_INDEXED');
      const cleanedReason = text
        .replace(/NOT_INDEXED/g, '')
        .replace(/INDEXED/g, '')
        .trim();

      setResults((prev) =>
        prev.map((row) =>
          row.url === targetUrl
            ? {
                ...row,
                deepVerified: true,
                deepStatus: isIndexed ? 'Indexed' : 'Not Found',
                deepReason: cleanedReason || (isIndexed ? 'URL appeared in live search results.' : 'No matching document returned for site: query.'),
              }
            : row
        )
      );
      setExpandedRow(targetUrl);
    } catch (err) {
      console.error('Deep Verify error:', err);
      setError('Could not complete live site: check. Please try again.');
    } finally {
      setVerifyingUrl(null);
    }
  };

  const downloadCSV = () => {
    if (!results.length) return;

    const escapeCell = (val: string) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = ['URL', 'Status', 'Action Recommended', 'Last Crawl', 'Coverage', 'Mobile Usable'];
    const csvContent = [
      headers.join(','),
      ...results.map((r) =>
        [r.url, r.status, r.action, r.lastCrawl, r.coverage, r.mobileUsable]
          .map(escapeCell)
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `indexing-results-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(downloadUrl);
  };

  const handleCheckAgain = () => {
    setResults([]);
    setCheckProgress(0);
    setError(null);
    setCurrentPage(1);
    setStatusFilter('All');
    setSearchQuery('');
    setExpandedRow(null);
  };

  const statusCounts = {
    total: results.length,
    indexed: results.filter((r) => r.status === 'Indexed').length,
    notIndexed: results.filter(
      (r) => r.status === 'Not Indexed' || r.status === 'Page with redirect'
    ).length,
    crawledQueue: results.filter((r) => r.status === 'Crawled - Currently not indexed').length,
    blocked: results.filter(
      (r) =>
        r.status === 'Excluded by ‘noindex’ tag' || r.status === 'Blocked by robots.txt'
    ).length,
  };

  const uniqueStatuses = ['All', ...Array.from(new Set(results.map((r) => r.status)))];

  const filteredResults = results.filter((row) => {
    const matchesStatus = statusFilter === 'All' || row.status === statusFilter;
    const matchesQuery =
      !searchQuery.trim() ||
      row.url.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedResults = filteredResults.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const getStatusColorClass = (status: string) => {
    if (status === 'Indexed') return 'text-status-indexed';
    if (status === 'Excluded by ‘noindex’ tag' || status === 'Blocked by robots.txt') {
      return 'text-status-error';
    }
    return 'text-status-warning';
  };

  return (
    <div className="bg-surface border border-line rounded-xl shadow-[0_1px_3px_rgba(15,23,42,0.04),0_12px_32px_-12px_rgba(15,23,42,0.06)] overflow-hidden">
      {/* Quiet toolbar header */}
      <div className="px-6 py-4 bg-canvas border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
          <span className="font-semibold text-ink">Bulk Index Checker</span>
          <span aria-hidden="true" className="text-line-strong">·</span>
          <span>
            {gscStatus?.connected
              ? `Search Console API connected (${gscStatus.properties.length} ${gscStatus.properties.length === 1 ? 'property' : 'properties'})`
              : 'GSC API not connected — HTTP & noindex fallback active'}
          </span>
        </div>

        <button
          type="button"
          onClick={onRefreshGscStatus}
          disabled={isRefreshingStatus}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isRefreshingStatus ? 'animate-spin' : ''}`} />
          {isRefreshingStatus ? 'Checking...' : 'Refresh API Status'}
        </button>
      </div>

      <div className="p-6 md:p-8">
        <AnimatePresence mode="wait">
          {results.length === 0 && !isChecking ? (
            <motion.div
              key="input-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="space-y-6"
            >
              {/* Domain + Sitemap inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label
                    htmlFor="domain-url"
                    className="block text-sm font-medium text-ink"
                  >
                    Domain URL <span className="text-ink-muted font-normal">(optional)</span>
                  </label>
                  <input
                    id="domain-url"
                    type="text"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-line rounded-lg text-ink placeholder:text-ink-muted focus:border-accent focus:bg-surface transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="sitemap-url"
                    className="block text-sm font-medium text-ink"
                  >
                    XML Sitemap URL <span className="text-ink-muted font-normal">(optional)</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="sitemap-url"
                      type="text"
                      value={sitemap}
                      onChange={(e) => setSitemap(e.target.value)}
                      placeholder="https://example.com/sitemap.xml"
                      className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-canvas border border-line rounded-lg text-ink placeholder:text-ink-muted focus:border-accent focus:bg-surface transition-colors"
                    />
                    <button
                      type="button"
                      onClick={handleFetchSitemap}
                      disabled={isFetchingSitemap}
                      className="px-4 py-2.5 text-sm font-semibold text-ink bg-surface border border-line-strong hover:bg-surface-muted rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 inline-flex items-center gap-2"
                    >
                      {isFetchingSitemap && <Loader2 className="w-4 h-4 animate-spin" />}
                      {isFetchingSitemap ? 'Fetching' : 'Fetch'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Error banner */}
              {error && (
                <div
                  role="alert"
                  className="p-3.5 bg-status-error-bg border border-red-200 rounded-lg text-sm text-status-error flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setError(null)}
                    aria-label="Dismiss error"
                    className="text-status-error/70 hover:text-status-error shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* URL Textarea */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <label htmlFor="bulk-urls" className="text-sm font-medium text-ink">
                    URLs to inspect (one per line)
                  </label>
                  <div className="flex items-center gap-3 text-xs">
                    {urlCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setUrls('')}
                        className="text-ink-muted hover:text-ink transition-colors cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                    <span
                      className={`font-mono tabular-nums ${
                        urlCount > MAX_URLS ? 'text-status-error font-semibold' : 'text-ink-muted'
                      }`}
                    >
                      {urlCount.toLocaleString()} / {MAX_URLS.toLocaleString()} URLs
                    </span>
                  </div>
                </div>

                <textarea
                  ref={textareaRef}
                  id="bulk-urls"
                  value={urls}
                  onChange={(e) => setUrls(e.target.value)}
                  placeholder={'https://example.com/\nhttps://example.com/pricing\nhttps://example.com/blog/technical-seo-guide'}
                  rows={8}
                  className="w-full p-4 font-mono text-[13px] leading-relaxed bg-canvas border border-line rounded-lg text-ink placeholder:text-ink-muted focus:border-accent focus:bg-surface transition-colors resize-y min-h-[180px]"
                />
              </div>

              {/* Action row */}
              <div className="pt-4 border-t border-line flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                  <span>Service account:</span>
                  <code className="font-mono text-[11px] bg-canvas border border-line rounded px-2 py-1 text-ink select-all">
                    {SERVICE_ACCOUNT_EMAIL}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-ink-secondary hover:text-ink border border-line rounded bg-surface hover:bg-surface-muted transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3 h-3 text-status-indexed" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleStartCheck}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Start Bulk Check
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="space-y-6"
            >
              {/* Progress bar when checking */}
              {isChecking && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-ink-secondary">
                    <span>Inspecting URLs in batches of 10...</span>
                    <span className="font-mono tabular-nums text-ink">{checkProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent transition-all duration-200"
                      style={{ width: `${checkProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3.5 bg-status-error-bg border border-red-200 rounded-lg text-sm text-status-error flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setError(null)}
                    aria-label="Dismiss error"
                    className="text-status-error/70 hover:text-status-error shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Summary Strip (single flat bordered strip with vertical dividers) */}
              <div className="grid grid-cols-2 sm:grid-cols-5 border border-line rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-line bg-canvas overflow-hidden">
                {[
                  { label: 'Total URLs', value: statusCounts.total, color: 'text-ink' },
                  { label: 'Indexed', value: statusCounts.indexed, color: 'text-status-indexed' },
                  { label: 'Not Indexed', value: statusCounts.notIndexed, color: 'text-status-warning' },
                  { label: 'Crawled Queue', value: statusCounts.crawledQueue, color: 'text-ink-secondary' },
                  { label: 'Blocked / Noindex', value: statusCounts.blocked, color: 'text-status-error' },
                ].map((stat) => (
                  <div key={stat.label} className="p-4">
                    <p className="text-xs text-ink-muted mb-1">{stat.label}</p>
                    <div className="flex items-baseline gap-1.5">
                      <span className={`text-2xl font-bold tabular-nums tracking-tight ${stat.color}`}>
                        {stat.value.toLocaleString()}
                      </span>
                      {stat.label !== 'Total URLs' && statusCounts.total > 0 && (
                        <span className="text-xs text-ink-muted tabular-nums">
                          {Math.round((stat.value / statusCounts.total) * 100)}%
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Filter + Export Controls */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCheckAgain}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-ink bg-surface border border-line-strong hover:bg-surface-muted rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    New Check
                  </button>

                  <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-muted rounded-lg">
                    {uniqueStatuses.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => {
                          setStatusFilter(status);
                          setCurrentPage(1);
                        }}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          statusFilter === status
                            ? 'bg-surface text-ink shadow-xs'
                            : 'text-ink-secondary hover:text-ink'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="relative flex-1 sm:w-56">
                    <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      placeholder="Filter URLs..."
                      className="w-full pl-8 pr-3 py-2 text-xs bg-canvas border border-line rounded-lg text-ink placeholder:text-ink-muted focus:border-accent focus:bg-surface transition-colors"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={downloadCSV}
                    disabled={results.length === 0}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>
              </div>

              {/* Source metadata line */}
              <div className="text-xs text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>
                  Data source:{' '}
                  <span className="font-medium text-ink">
                    {results.some((r) => r.realData)
                      ? 'Official Search Console URL Inspection API'
                      : 'HTTP Status & Noindex Inspection'}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Showing {filteredResults.length} of {results.length} URLs
                </span>
              </div>

              {/* Results Table */}
              <div className="border border-line rounded-lg overflow-hidden bg-surface">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-canvas border-b border-line">
                      <tr>
                        <th className="px-4 py-3 text-xs font-semibold text-ink">URL</th>
                        <th className="px-4 py-3 text-xs font-semibold text-ink">Status</th>
                        <th className="px-4 py-3 text-xs font-semibold text-ink">Recommended Action</th>
                        <th className="px-4 py-3 text-xs font-semibold text-ink">Last Crawl</th>
                        <th className="px-4 py-3 text-xs font-semibold text-ink text-right">Verify</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {paginatedResults.map((row) => (
                        <Fragment key={row.url}>
                          <tr className="hover:bg-canvas/60 transition-colors">
                            <td className="px-4 py-3.5 max-w-[280px] truncate font-mono text-xs text-ink" title={row.url}>
                              {row.url}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <span className={`text-xs font-semibold ${getStatusColorClass(row.status)}`}>
                                {row.status}
                              </span>
                              {row.realData && (
                                <span className="ml-2 text-[11px] text-ink-muted">
                                  · API
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-ink-secondary">
                              {row.action}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs text-ink-muted tabular-nums whitespace-nowrap">
                              {row.lastCrawl}
                            </td>
                            <td className="px-4 py-3.5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center justify-end gap-2">
                                {row.deepVerified ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedRow(expandedRow === row.url ? null : row.url)
                                    }
                                    className={`text-xs font-semibold cursor-pointer hover:underline ${
                                      row.deepStatus === 'Indexed'
                                        ? 'text-status-indexed'
                                        : 'text-status-error'
                                    }`}
                                  >
                                    site: {row.deepStatus}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleDeepVerify(row.url)}
                                    disabled={!!verifyingUrl}
                                    title="Double-check with live Google site: search"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-ink-secondary hover:text-ink bg-canvas border border-line rounded hover:bg-surface-muted transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    {verifyingUrl === row.url ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <Search className="w-3.5 h-3.5" />
                                    )}
                                    Check site:
                                  </button>
                                )}
                                <a
                                  href={row.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label={`Open ${row.url}`}
                                  className="p-1.5 text-ink-muted hover:text-accent rounded transition-colors"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </td>
                          </tr>
                          {row.deepVerified && expandedRow === row.url && row.deepReason && (
                            <tr className="bg-canvas/80">
                              <td colSpan={5} className="px-4 py-3 text-xs text-ink-secondary leading-relaxed">
                                <span className="font-semibold text-ink mr-2">Live site: finding:</span>
                                {row.deepReason}
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      ))}

                      {isChecking && results.length < urlList.length && (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-sm text-ink-secondary">
                            <span className="inline-flex items-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin text-accent" />
                              Inspecting remaining URLs...
                            </span>
                          </td>
                        </tr>
                      )}

                      {!isChecking && filteredResults.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-4 py-12 text-center text-sm text-ink-muted">
                            No URLs match the current filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination */}
              {filteredResults.length > PAGE_SIZE && (
                <div className="flex items-center justify-between pt-2 text-xs text-ink-secondary">
                  <span className="tabular-nums">
                    Page {safePage} of {totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={safePage === 1}
                      aria-label="Previous page"
                      className="inline-flex items-center justify-center w-9 h-9 border border-line rounded-lg hover:bg-surface-muted disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={safePage === totalPages}
                      aria-label="Next page"
                      className="inline-flex items-center justify-center w-9 h-9 border border-line rounded-lg hover:bg-surface-muted disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
