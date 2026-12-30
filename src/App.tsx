import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenAI } from "@google/genai";
import { 
  Search, 
  ArrowRight, 
  CheckCircle, 
  Zap, 
  Layout, 
  ShieldCheck, 
  Activity, 
  FileText, 
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Info,
  Filter,
  RotateCcw,
  Copy,
  AlertCircle
} from 'lucide-react';

export default function App() {
  const [domain, setDomain] = useState('');
  const [sitemap, setSitemap] = useState('');
  const [urls, setUrls] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [isFetchingSitemap, setIsFetchingSitemap] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<any[]>([]);
  const [checkProgress, setCheckProgress] = useState(0);
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [verifyingUrl, setVerifyingUrl] = useState<string | null>(null);
  const [gscStatus, setGscStatus] = useState<{ connected: boolean; properties: string[]; email?: string; error?: string } | null>(null);
  const pageSize = 20;

  const SERVICE_ACCOUNT_EMAIL = "krispcall@krispcall-354209.iam.gserviceaccount.com";

  const aiRef = useRef<any>(null);

  useEffect(() => {
    if (!aiRef.current && process.env.GEMINI_API_KEY) {
      aiRef.current = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    fetchGscStatus();
  }, []);

  const fetchGscStatus = async () => {
    try {
      const res = await fetch('/api/gsc-connection');
      const data = await res.json();
      setGscStatus(data);
    } catch (e) {
      console.error("Failed to fetch GSC status", e);
    }
  };

  const handleDeepVerify = async (url: string, index: number) => {
    if (!aiRef.current) {
      setError("AI verification unavailable. Check API key.");
      return;
    }

    setVerifyingUrl(url);
    try {
      const response = await aiRef.current.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `I need to verify if the URL "${url}" is indexed in Google Search. 
        Step 1: Use Google Search to search for exactly "site:${url}".
        Step 2: If you see the result snippet for this specific URL, it is INDEXED.
        Step 3: If you see "Your search - site:${url} - did not match any documents", it is NOT_INDEXED.
        
        Answer with "INDEXED" or "NOT_INDEXED" and explain exactly what you saw in the search results.`,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      const text = response.text || "";
      const isIndexed = text.includes("INDEXED") && !text.includes("NOT_INDEXED");
      
      const newResults = [...results];
      newResults[index] = {
        ...newResults[index],
        deepVerified: true,
        deepStatus: isIndexed ? "Indexed" : "Not Found",
        deepReason: text.replace("INDEXED", "").replace("NOT_INDEXED", "").trim()
      };
      setResults(newResults);
    } catch (err) {
      console.error("Deep Verify error:", err);
    } finally {
      setVerifyingUrl(null);
    }
  };

  const urlList = urls.split('\n').filter(line => line.trim());
  const urlCount = urlList.length;
  const maxUrls = 2000;

  const handleFetchSitemap = async () => {
    if (!sitemap) {
      setError('Please enter a sitemap URL first.');
      return;
    }
    
    setIsFetchingSitemap(true);
    setError(null);
    
    try {
      const response = await fetch('/api/fetch-sitemap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: sitemap })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch sitemap');
      }
      
      if (data.isIndex) {
        setUrls(data.urls.join('\n'));
        setError('This is a sitemap index. Sitemaps found: ' + data.urls.length + '. You can paste individual ones.');
      } else {
        setUrls(data.urls.join('\n'));
        // Clear previous results when new sitemap is fetched
        setResults([]);
        setCheckProgress(0);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsFetchingSitemap(false);
    }
  };

  const handleStartCheck = async () => {
    const urlList = urls.split('\n').filter(line => line.trim());
    if (!urlList.length) {
      setError('Please enter some URLs to check.');
      return;
    }

    setIsChecking(true);
    setError(null);
    setResults([]);
    setCheckProgress(0);

    // Process in batches of 10 for real-time validation
    const batchSize = 10;
    const allResults = [];

    try {
      for (let i = 0; i < urlList.length; i += batchSize) {
        const batch = urlList.slice(i, i + batchSize);
        const response = await fetch('/api/check-urls', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            urls: batch,
            siteUrl: domain || sitemap.split('/').slice(0, 3).join('/') // Fallback to sitemap base
          })
        });

        if (!response.ok) throw new Error('Check failed');

        const { results: batchResults } = await response.json();
        allResults.push(...batchResults);
        setResults([...allResults]);
        setCheckProgress(Math.min(100, Math.round(((i + batch.length) / urlList.length) * 100)));
      }
      setCurrentPage(1); // Reset to first page after check finishes
    } catch (err: any) {
      setError('An error occurred during the check: ' + err.message);
    } finally {
      setIsChecking(false);
    }
  };

  const downloadCSV = () => {
    if (!results.length) return;
    
    const headers = ['URL', 'Status', 'Action Recommended', 'Last Crawl', 'Coverage', 'Mobile Usable'];
    const csvContent = [
      headers.join(','),
      ...results.map(r => `"${r.url}","${r.status}","${r.action}","${r.lastCrawl}","${r.coverage}","${r.mobileUsable}"`)
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `indexing-results-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const handleCheckAgain = () => {
    setResults([]);
    setCheckProgress(0);
    setError(null);
    setCurrentPage(1);
    setStatusFilter('All');
  };

  const filteredResults = statusFilter === 'All' 
    ? results 
    : results.filter(r => r.status === statusFilter);

  const totalPages = Math.ceil(filteredResults.length / pageSize);
  const paginatedResults = filteredResults.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const statuses = ['All', ...new Set(results.map(r => r.status))];

  return (
    <div className="min-h-screen flex flex-col selection:bg-brand-primary/20 selection:text-brand-primary">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-brand-surface-card/80 backdrop-blur-md border-b border-brand-outline-variant px-6 h-20">
        <div className="max-w-6xl mx-auto h-full flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center">
              <Activity className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-brand-primary tracking-tight">Indexing Intelligence</span>
          </div>
          
          <div className="hidden md:flex items-center gap-10">
            <a href="#how-it-works" className="text-sm font-medium text-brand-on-surface-variant hover:text-brand-primary transition-colors">How it Works</a>
            <a href="#features" className="text-sm font-medium text-brand-on-surface-variant hover:text-brand-primary transition-colors">Features</a>
            <button className="px-6 py-2.5 bg-brand-primary text-white rounded-full text-sm font-semibold hover:bg-brand-primary-hover shadow-lg shadow-brand-primary/20 transition-all active:scale-95">
              Get Full Suite
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-grow">
        {/* Hero Section */}
        <header className="pt-20 pb-12 px-6 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto"
          >
            <span className="inline-block px-4 py-1.5 mb-6 text-[11px] font-extrabold bg-brand-primary-light text-brand-primary rounded-full uppercase tracking-[0.1em]">
              Free SEO Tool
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-brand-on-surface mb-6 leading-[1.15] tracking-tight">
              {results.length > 0 ? 'Indexing Report' : 'Free Bulk Google Index Checker'}
            </h1>
            <p className="text-lg text-brand-on-surface-variant max-w-2xl mx-auto leading-relaxed">
              {results.length > 0 
                ? `Successfully checked ${results.length} URLs. Review the status and recommended actions below.`
                : 'Verify the indexing status of up to 2,000 URLs instantly. Get real-time data directly from the source to identify crawl issues and boost your search visibility.'
              }
            </p>
          </motion.div>
        </header>

        {/* Tool Section */}
        <section className="px-6 pb-24">
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-4xl mx-auto bg-brand-surface-card border border-brand-outline-variant rounded-2xl p-8 shadow-2xl relative"
          >
            <AnimatePresence mode="wait">
              {results.length === 0 && !isChecking ? (
                <motion.div
                  key="inputs"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                    <div className="space-y-3">
                      <label className="text-xs font-extrabold text-brand-on-surface uppercase tracking-widest flex items-center gap-2">
                        Domain URL
                        <Info className="w-3.5 h-3.5 text-brand-outline" />
                      </label>
                      <input 
                        type="text" 
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        placeholder="https://example.com"
                        className="w-full px-4 py-3.5 border border-brand-outline-variant rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all bg-brand-surface text-sm"
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <label className="text-xs font-extrabold text-brand-on-surface uppercase tracking-widest">
                        Sitemap URL (Optional)
                      </label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={sitemap}
                          onChange={(e) => setSitemap(e.target.value)}
                          placeholder="https://example.com/sitemap.xml"
                          className="flex-1 px-4 py-3.5 border border-brand-outline-variant rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all bg-brand-surface text-sm"
                        />
                        <button 
                          onClick={handleFetchSitemap}
                          disabled={isFetchingSitemap}
                          className="px-6 py-2 border-2 border-brand-primary text-brand-primary font-bold rounded-xl hover:bg-brand-primary-light transition-all active:scale-95 text-sm disabled:opacity-50 disabled:cursor-wait min-w-[80px] flex items-center justify-center"
                        >
                          {isFetchingSitemap ? <div className="w-4 h-4 border-2 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin" /> : 'Fetch'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-medium rounded-xl flex items-center gap-3"
                    >
                      <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-black">!</span>
                      </div>
                      {error}
                    </motion.div>
                  )}

                  <div className="space-y-3 mb-10">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-extrabold text-brand-on-surface uppercase tracking-widest">
                        Manual URL Entry
                      </label>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wider transition-colors ${urlCount > maxUrls ? 'bg-red-100 text-red-600' : 'bg-brand-surface text-brand-on-surface-variant'}`}>
                        {urlCount.toLocaleString()} / {maxUrls.toLocaleString()} URLs
                      </span>
                    </div>
                    <textarea 
                      value={urls}
                      onChange={(e) => setUrls(e.target.value)}
                      placeholder="Paste your URLs here, one per line..."
                      rows={10}
                      className="w-full p-5 border border-brand-outline-variant rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all font-mono text-sm bg-brand-surface resize-none shadow-inner"
                    />
                  </div>

                  {/* GSC Setup Instructions */}
                  <div className="mb-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-blue-50/50 border border-blue-100 rounded-2xl p-6">
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <ShieldCheck className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="space-y-2">
                          <h4 className="text-sm font-black text-blue-900 uppercase tracking-tight">Enable Official Search Console API</h4>
                          <p className="text-xs text-blue-800/80 leading-relaxed">
                            To get 100% accurate indexing data, you must add the following service account as a <strong>Viewer</strong> to your Google Search Console property:
                          </p>
                          <div className="flex items-center gap-2 mt-3">
                            <code className="bg-white px-3 py-2 rounded-lg border border-blue-200 text-[10px] font-bold text-blue-900 select-all">
                              {SERVICE_ACCOUNT_EMAIL}
                            </code>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(SERVICE_ACCOUNT_EMAIL);
                              }}
                              className="p-2 bg-white border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
                            >
                              <Copy className="w-3.5 h-3.5 text-blue-600" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className={`${gscStatus?.connected ? 'bg-green-50/50 border-green-100' : 'bg-amber-50/50 border-amber-100'} border rounded-2xl p-6 flex flex-col justify-between`}>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className={`text-[10px] font-black uppercase tracking-widest ${gscStatus?.connected ? 'text-green-700' : 'text-amber-700'}`}>API Connection</h4>
                          <div className={`w-2 h-2 rounded-full ${gscStatus?.connected ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`} />
                        </div>
                        {gscStatus?.connected ? (
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-green-900">Connected Successfully</p>
                            <p className="text-[10px] text-green-700 opacity-70 leading-tight">
                              Access to {gscStatus.properties.length} properties
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-amber-900">Pending Setup</p>
                            <p className="text-[10px] text-amber-700 opacity-70 leading-tight">
                              {gscStatus?.error || 'Make sure permissions are granted in GSC'}
                            </p>
                          </div>
                        )}
                      </div>
                      <button 
                        onClick={fetchGscStatus}
                        className="mt-4 flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-white border border-brand-outline-variant/30 text-[10px] font-black uppercase tracking-widest hover:bg-brand-surface transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Check Status
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row items-center justify-between gap-8 pt-8 border-t border-brand-outline-variant">
                    <div className="flex flex-wrap items-center gap-8 text-brand-on-surface-variant">
                      <div className="flex items-center gap-2.5 group">
                        <div className="p-1.5 bg-green-50 rounded-lg group-hover:bg-green-100 transition-colors">
                          <ShieldCheck className="w-5 h-5 text-green-600" />
                        </div>
                        <span className="text-sm font-semibold tracking-tight">Official API Source</span>
                      </div>
                      <div className="flex items-center gap-2.5 group">
                        <div className="p-1.5 bg-brand-primary-light/30 rounded-lg group-hover:bg-brand-primary-light/50 transition-colors">
                          <Zap className="w-5 h-5 text-brand-primary" />
                        </div>
                        <span className="text-sm font-semibold tracking-tight">Real-time Check</span>
                      </div>
                    </div>

                    <button 
                      onClick={handleStartCheck}
                      disabled={isChecking}
                      className={`group relative w-full md:w-auto overflow-hidden bg-brand-primary text-white px-12 py-4.5 rounded-xl font-bold hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 shadow-xl shadow-brand-primary/30 ${isChecking ? 'opacity-80 cursor-wait' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        Start Bulk Check
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="results-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {/* Summary Dashboard */}
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
                    {[
                      { label: 'Total URLs', value: results.length, color: 'text-brand-on-surface', bg: 'bg-brand-surface' },
                      { label: 'Indexed', value: results.filter(r => r.status === 'Indexed').length, color: 'text-green-600', bg: 'bg-green-50' },
                      { label: 'Not Indexed', value: results.filter(r => r.status === 'Not Indexed' || r.status === 'Page with redirect').length, color: 'text-amber-600', bg: 'bg-amber-50' },
                      { label: 'Crawled / Queue', value: results.filter(r => r.status === 'Crawled - Currently not indexed').length, color: 'text-slate-500', bg: 'bg-slate-50' },
                      { label: 'Blocked / Noindex', value: results.filter(r => r.status === 'Excluded by ‘noindex’ tag' || r.status === 'Blocked by robots.txt').length, color: 'text-red-600', bg: 'bg-red-50' },
                    ].map((stat, idx) => (
                      <div key={idx} className={`${stat.bg} p-5 rounded-2xl border border-brand-outline-variant/30 flex flex-col gap-1`}>
                        <p className="text-[10px] font-black uppercase tracking-widest text-brand-on-surface-variant opacity-70">{stat.label}</p>
                        <div className="flex items-baseline gap-2">
                          <p className={`text-2xl font-black ${stat.color}`}>{stat.value.toLocaleString()}</p>
                          {stat.label !== 'Total URLs' && results.length > 0 && (
                            <span className="text-[10px] font-bold opacity-60">
                              ({Math.round((stat.value / results.length) * 100)}%)
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 pb-8 border-b border-brand-outline-variant">
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={handleCheckAgain}
                        className="flex items-center gap-2 px-5 py-2.5 bg-brand-surface border border-brand-outline-variant rounded-xl text-sm font-bold text-brand-on-surface hover:bg-brand-surface-high transition-all active:scale-95"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Check Again
                      </button>
                      <div className="h-6 w-px bg-brand-outline-variant hidden md:block" />
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-black uppercase text-brand-outline tracking-widest">Status</p>
                        <p className="text-sm font-bold text-brand-on-surface">
                          {isChecking ? `Checking (${checkProgress}%)` : 'Check Complete'}
                        </p>
                      </div>
                      <div className="h-6 w-px bg-brand-outline-variant hidden md:block" />
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-brand-surface border border-brand-outline-variant rounded-lg">
                        <div className={`w-1.5 h-1.5 rounded-full ${results.some(r => r.realData) ? 'bg-blue-500' : 'bg-green-500'} animate-pulse`} />
                        <span className="text-[10px] font-bold text-brand-on-surface-variant uppercase tracking-tighter">
                          {results.some(r => r.realData) ? 'Official Search Console API' : 'Verified: Noindex & HTTP Status'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto">
                      <div className="relative flex-1 md:flex-initial">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-outline" />
                        <select 
                          value={statusFilter}
                          onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setCurrentPage(1);
                          }}
                          className="pl-10 pr-8 py-2.5 w-full bg-brand-surface border border-brand-outline-variant rounded-xl text-sm font-bold text-brand-on-surface appearance-none focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                        >
                          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <button 
                        onClick={downloadCSV}
                        disabled={results.length === 0}
                        className="flex items-center gap-2 px-5 py-2.5 bg-brand-primary text-white rounded-xl text-sm font-bold hover:bg-brand-primary-hover transition-all active:scale-95 shadow-lg shadow-brand-primary/20 disabled:opacity-50"
                      >
                        <FileText className="w-4 h-4" />
                        Export
                      </button>
                    </div>
                  </div>

                  <div className="border border-brand-outline-variant rounded-xl overflow-hidden bg-white shadow-sm mb-6">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-brand-surface border-b border-brand-outline-variant">
                          <tr>
                            <th className="px-5 py-4 font-extrabold text-brand-on-surface uppercase tracking-wider text-[10px]">URL</th>
                            <th className="px-5 py-4 font-extrabold text-brand-on-surface uppercase tracking-wider text-[10px]">Status</th>
                            <th className="px-5 py-4 font-extrabold text-brand-on-surface uppercase tracking-wider text-[10px]">Action Recommended</th>
                            <th className="px-5 py-4 font-extrabold text-brand-on-surface uppercase tracking-wider text-[10px]">Crawl Date</th>
                            <th className="px-5 py-4"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-outline-variant">
                          {paginatedResults.map((res, i) => (
                            <motion.tr 
                              key={i}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="hover:bg-brand-surface-low transition-colors"
                            >
                              <td className="px-5 py-5 max-w-xs truncate font-medium text-brand-on-surface">{res.url}</td>
                              <td className="px-5 py-5">
                                <div className="flex items-center gap-2">
                                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide border ${
                                    res.status === 'Indexed' 
                                      ? 'bg-green-50 text-green-700 border-green-100' 
                                      : 'bg-amber-50 text-amber-900 border-amber-200'
                                  }`}>
                                    {res.status}
                                  </span>
                                  {res.realData && (
                                    <span className="text-[8px] font-black bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded uppercase">API</span>
                                  )}
                                </div>
                              </td>
                              <td className="px-5 py-5">
                                <div className="flex items-center gap-2 text-brand-on-surface-variant font-medium">
                                  <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                                  {res.action}
                                </div>
                              </td>
                              <td className="px-5 py-5 text-brand-on-surface-variant font-mono text-[11px] font-semibold">{res.lastCrawl}</td>
                              <td className="px-5 py-5 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  {res.deepVerified ? (
                                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${res.deepStatus === 'Indexed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                      Search Check: {res.deepStatus}
                                    </span>
                                  ) : (
                                    <button 
                                      onClick={() => handleDeepVerify(res.url, (currentPage - 1) * pageSize + i)}
                                      disabled={!!verifyingUrl}
                                      title="Double Check with Google Search"
                                      className="p-2 text-brand-outline hover:text-brand-primary hover:bg-brand-primary-light/50 rounded-lg transition-colors"
                                    >
                                      {verifyingUrl === res.url ? (
                                        <div className="w-4 h-4 border-2 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin" />
                                      ) : (
                                        <Search className="w-4 h-4" />
                                      )}
                                    </button>
                                  )}
                                  <a href={res.url} target="_blank" rel="noreferrer" className="text-brand-primary p-2 rounded-lg hover:bg-brand-primary-light/50 transition-colors inline-block">
                                    <ExternalLink className="w-4 h-4" />
                                  </a>
                                </div>
                              </td>
                            </motion.tr>
                          ))}
                          {isChecking && results.length < urlList?.length && (
                            <tr>
                              <td colSpan={5} className="px-5 py-12 text-center">
                                <div className="flex flex-col items-center gap-4">
                                  <div className="w-8 h-8 border-3 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
                                  <p className="text-sm font-bold text-brand-on-surface-variant animate-pulse">
                                    Analyzing site structure and indexing signals...
                                  </p>
                                </div>
                              </td>
                            </tr>
                          )}
                          {!isChecking && filteredResults.length === 0 && (
                            <tr>
                              <td colSpan={5} className="px-5 py-20 text-center text-brand-on-surface-variant font-bold">
                                No URLs found matching this filter.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {filteredResults.length > pageSize && (
                    <div className="flex items-center justify-between px-2">
                      <p className="text-xs font-bold text-brand-on-surface-variant">
                        Page {currentPage} of {totalPages}
                      </p>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                          disabled={currentPage === 1}
                          className="p-2 border border-brand-outline-variant rounded-xl disabled:opacity-30 hover:bg-brand-surface-high transition-colors"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                          disabled={currentPage === totalPages}
                          className="p-2 border border-brand-outline-variant rounded-xl disabled:opacity-30 hover:bg-brand-surface-high transition-colors"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* How it Works Section */}
        <section id="how-it-works" className="py-24 px-6 bg-brand-surface">
          <div className="max-w-5xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-brand-on-surface mb-16">How it works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
              {[
                {
                  step: 1,
                  title: "Input URLs",
                  desc: "Paste your list or connect a sitemap to automatically pull all active URLs."
                },
                {
                  step: 2,
                  title: "Verify Status",
                  desc: "We query the GSC API to find the exact indexing state of every individual URL."
                },
                {
                  step: 3,
                  title: "Export Data",
                  desc: "Download a comprehensive report in CSV format with crawl dates and status codes."
                }
              ].map((item, idx) => (
                <div key={idx} className="flex flex-col items-center group">
                  <div className="w-16 h-16 rounded-2xl bg-brand-primary-light text-brand-primary flex items-center justify-center text-2xl font-black mb-8 group-hover:scale-110 group-hover:rotate-3 transition-transform">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold text-brand-on-surface mb-3">{item.title}</h3>
                  <p className="text-brand-on-surface-variant text-[15px] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pro Banner */}
        <section id="features" className="py-24 px-6 mb-24">
          <div className="max-w-6xl mx-auto bg-gradient-to-br from-brand-inverse-surface to-brand-on-surface rounded-[2rem] p-10 md:p-14 overflow-hidden relative group">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand-primary/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3" />
            
            <div className="flex flex-col lg:flex-row items-center gap-14 relative z-10">
              <div className="flex-1 space-y-8">
                <div className="flex items-center gap-3 text-green-400">
                  <Sparkles className="w-6 h-6 fill-current" />
                  <span className="font-black text-xs uppercase tracking-[0.2em]">Professional Version</span>
                </div>
                
                <h2 className="text-4xl md:text-5xl font-extrabold text-white leading-tight">
                  Unlock Deeper<br />Crawl Insights
                </h2>
                
                <p className="text-lg text-white/70 max-w-xl leading-relaxed">
                  Connect your GSC property directly to bypass daily individual limits and get deeper insights like <span className="text-white font-semibold">"Crawl-Allowed"</span> and <span className="text-white font-semibold">"Indexing-Allowed"</span> status.
                </p>

                <div className="flex flex-wrap gap-4 pt-4">
                  <button className="px-10 py-4 bg-white text-brand-on-surface rounded-xl font-extrabold hover:bg-brand-on-inverse-surface transition-colors shadow-2xl shadow-black/20">
                    Upgrade Connection
                  </button>
                  <button className="px-10 py-4 border border-white/20 text-white rounded-xl font-extrabold hover:bg-white/5 transition-colors flex items-center gap-2">
                    View Demo Report
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="w-full lg:w-[45%]">
                <motion.div 
                  initial={{ rotate: 2, y: 20 }}
                  whileInView={{ rotate: 0, y: 0 }}
                  className="rounded-2xl overflow-hidden border border-white/10 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)] bg-slate-900 aspect-video relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent flex items-end p-6">
                    <div className="w-full h-1/2 bg-brand-primary/5 rounded-t-full blur-3xl" />
                  </div>
                  {/* Mock image content */}
                  <div className="absolute inset-4 rounded-xl border border-white/5 bg-slate-800/50 flex flex-col p-4 gap-4 overflow-hidden">
                    <div className="flex justify-between items-center">
                      <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-400/50" />
                        <div className="w-3 h-3 rounded-full bg-amber-400/50" />
                        <div className="w-3 h-3 rounded-full bg-green-400/50" />
                      </div>
                      <div className="w-24 h-4 bg-white/5 rounded-full" />
                    </div>
                    <div className="flex-1 flex gap-4">
                      <div className="hidden md:block w-32 h-full bg-white/5 rounded-lg border border-white/5" />
                      <div className="flex-1 space-y-4">
                        <div className="grid grid-cols-3 gap-2">
                          <div className="h-20 bg-brand-primary/10 rounded-lg border border-brand-primary/20" />
                          <div className="h-20 bg-white/5 rounded-lg border border-white/5" />
                          <div className="h-20 bg-white/5 rounded-lg border border-white/5" />
                        </div>
                        <div className="h-32 bg-white/5 rounded-lg border border-white/5 flex items-end p-2 gap-1 overflow-hidden">
                          {[40, 70, 45, 90, 65, 80, 55, 95].map((h, i) => (
                            <div key={i} className="flex-1 bg-brand-primary/40 rounded-t-sm" style={{ height: `${h}%` }} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Image fallback if we wanted real image: */}
                  {/* <img src="https://..." className="w-full h-full object-cover" /> */}
                </motion.div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-brand-surface-card border-t border-brand-outline-variant py-20 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12 text-center md:text-left">
          <div className="space-y-4">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <Activity className="text-brand-primary w-6 h-6" />
              <span className="text-2xl font-black text-brand-on-surface tracking-tight">Indexing Intelligence</span>
            </div>
            <p className="text-sm text-brand-on-surface-variant font-medium">
              © 2026 Indexing Intelligence. The professional standard for search performance.
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-x-10 gap-y-4">
            {['Privacy Policy', 'Terms of Service', 'About Us', 'Feedback'].map((link) => (
              <a key={link} href="#" className="text-sm font-bold text-brand-on-surface-variant hover:text-brand-primary transition-colors">
                {link}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
