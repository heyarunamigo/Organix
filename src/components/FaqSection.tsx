import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/homepageContent';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section id="faq" className="py-20 md:py-28 border-t border-line bg-canvas">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-4">
            <p className="text-sm font-medium text-accent">FAQ</p>
            <h2 className="text-3xl font-bold tracking-tight text-ink text-balance leading-[1.15]">
              Common questions
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Clear answers on Search Console permissions, API quotas, verification accuracy, and CSV exports.
            </p>
          </div>

          <div className="lg:col-span-8 border-t border-line">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => toggle(idx)}
                    aria-expanded={isOpen}
                    className="w-full py-5 flex items-center justify-between gap-6 text-left cursor-pointer group"
                  >
                    <span className="text-base font-semibold text-ink group-hover:text-accent transition-colors leading-snug">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-ink-muted shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-accent' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-[15px] text-ink-secondary leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
