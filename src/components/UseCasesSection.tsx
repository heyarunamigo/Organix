import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { USE_CASES } from '../data/homepageContent';

interface UseCasesSectionProps {
  onLoadSampleUrls: (urls: string[]) => void;
}

export function UseCasesSection({ onLoadSampleUrls }: UseCasesSectionProps) {
  const [activeId, setActiveId] = useState(USE_CASES[0].id);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const active = USE_CASES.find((item) => item.id === activeId) || USE_CASES[0];

  return (
    <section id="use-cases" className="py-20 md:py-28 border-t border-line bg-surface">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-accent mb-3">Use Cases</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-ink text-balance leading-[1.15]">
              Built for teams responsible for organic search visibility
            </h2>
          </div>

          <p className="text-base text-ink-secondary max-w-md leading-relaxed">
            Whether you audit twenty client domains or manage a single large catalog, every workflow starts with accurate, exportable index verdicts.
          </p>
        </div>

        {/* Interactive Audience Tabs */}
        <div
          role="tablist"
          aria-label="Target audience use cases"
          className="flex flex-wrap gap-2 pb-8 mb-10 border-b border-line"
        >
          {USE_CASES.map((item) => {
            const isSelected = item.id === active.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveId(item.id)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border ${
                  isSelected
                    ? 'bg-ink text-white border-ink'
                    : 'bg-canvas text-ink-secondary border-line hover:text-ink hover:border-line-strong'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Active Use Case Split */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch"
          >
            {/* Copy column */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-8">
              <div className="space-y-6">
                <p className="text-xs font-medium text-ink-muted">
                  {active.audience}
                </p>
                <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-ink text-balance leading-[1.2]">
                  {active.headline}
                </h3>

                <div className="space-y-4 text-[15px] leading-relaxed text-ink-secondary">
                  <p>{active.problem}</p>
                  <p className="text-ink font-medium">{active.solution}</p>
                </div>

                <ul className="space-y-3 pt-2">
                  {active.deliverables.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-sm text-ink-secondary leading-relaxed">
                      <Check className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">
                    {active.metricValue}
                  </p>
                  <p className="text-xs text-ink-muted max-w-[260px] mt-1">
                    {active.metricLabel}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onLoadSampleUrls(active.sampleUrls)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Load Example URLs
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Image column */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] lg:min-h-[420px] rounded-xl overflow-hidden border border-line bg-surface-muted">
                {!failedImages[active.id] ? (
                  <img
                    src={active.image}
                    alt={active.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [active.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-surface-muted to-accent-subtle">
                    <p className="text-sm font-semibold text-ink">{active.label}</p>
                    <p className="text-xs text-ink-muted mt-1 max-w-xs">{active.audience}</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
