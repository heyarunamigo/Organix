import { useState } from 'react';
import { Copy, Check, RotateCcw, ShieldCheck } from 'lucide-react';
import { HOW_IT_WORKS_STEPS, SERVICE_ACCOUNT_EMAIL } from '../data/homepageContent';

interface GscStatus {
  connected: boolean;
  properties: string[];
  email?: string;
  error?: string;
}

interface HowItWorksSectionProps {
  gscStatus: GscStatus | null;
  onRefreshGscStatus: () => void;
  isRefreshingStatus: boolean;
}

export function HowItWorksSection({
  gscStatus,
  onRefreshGscStatus,
  isRefreshingStatus,
}: HowItWorksSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SERVICE_ACCOUNT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  return (
    <section id="how-it-works" className="py-20 md:py-28 border-t border-line bg-canvas">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-medium text-accent mb-3">How It Works</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-ink text-balance leading-[1.15]">
            From raw URL list to verified index report in three steps
          </h2>
        </div>

        {/* Clean 3-column editorial progression */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-16 border-b border-line">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <div key={step.number} className="flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <span className="font-mono text-sm font-semibold text-accent tabular-nums">
                  {step.number}
                </span>
                <h3 className="text-xl font-bold text-ink tracking-tight leading-snug">
                  {step.title}
                </h3>
                <p className="text-[15px] text-ink-secondary leading-relaxed">
                  {step.description}
                </p>
              </div>
              <p className="pt-4 border-t border-line text-xs font-medium text-ink-muted">
                {step.detail}
              </p>
            </div>
          ))}
        </div>

        {/* GSC Read-Only Setup Panel */}
        <div className="mt-14 bg-surface border border-line rounded-xl p-6 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-2.5 text-ink">
                <ShieldCheck className="w-5 h-5 text-accent shrink-0" />
                <h3 className="text-lg font-bold tracking-tight">
                  Connect Google Search Console for official verdicts
                </h3>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed max-w-2xl">
                Add this read-only service account as a Viewer inside your Google Search Console property settings. Once added, every batch run pulls directly from Google’s URL Inspection API.
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <code className="font-mono text-xs bg-canvas border border-line rounded-lg px-3.5 py-2.5 text-ink break-all select-all">
                  {SERVICE_ACCOUNT_EMAIL}
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-ink bg-surface border border-line-strong hover:bg-surface-muted rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-status-indexed" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy Email
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-line lg:pl-8 space-y-4">
              <p className="text-xs font-medium text-ink-muted">Setup checklist</p>
              <ol className="space-y-2.5 text-sm text-ink-secondary">
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-ink-muted pt-0.5 tabular-nums">1.</span>
                  <span>Open Search Console, select your property, and go to Settings &rarr; Users and permissions.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-ink-muted pt-0.5 tabular-nums">2.</span>
                  <span>Click Add user, paste the email above, and set Permission to Restricted (Viewer).</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-ink-muted pt-0.5 tabular-nums">3.</span>
                  <span>Return here and click Check Connection to confirm property access.</span>
                </li>
              </ol>

              <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-ink-secondary">
                  {gscStatus?.connected
                    ? `Connected · ${gscStatus.properties.length} ${gscStatus.properties.length === 1 ? 'property' : 'properties'}`
                    : 'Not connected yet'}
                </span>
                <button
                  type="button"
                  onClick={onRefreshGscStatus}
                  disabled={isRefreshingStatus}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-ink bg-canvas border border-line hover:bg-surface-muted rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${isRefreshingStatus ? 'animate-spin' : ''}`} />
                  {isRefreshingStatus ? 'Checking...' : 'Check Connection'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
