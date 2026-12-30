import { ArrowRight } from 'lucide-react';
import { COMPARISON_ROWS } from '../data/homepageContent';

interface ComparisonSectionProps {
  onJumpToChecker: () => void;
}

export function ComparisonSection({ onJumpToChecker }: ComparisonSectionProps) {
  return (
    <section className="py-20 md:py-24 bg-ink text-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-300 mb-3">Workflow Comparison</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white text-balance leading-[1.15]">
              Stop inspecting URLs one browser tab at a time
            </h2>
          </div>

          <button
            type="button"
            onClick={onJumpToChecker}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-ink bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
          >
            Start a Batch Check
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="border border-slate-700/80 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-slate-800/80 border-b border-slate-700/80">
                <tr>
                  <th className="px-6 py-4 font-semibold text-slate-200 w-1/4">Task</th>
                  <th className="px-6 py-4 font-semibold text-slate-300 w-3/8">
                    Manual Search Console
                  </th>
                  <th className="px-6 py-4 font-semibold text-white w-3/8">
                    Indexing Intelligence
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.criterion} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-medium text-white whitespace-nowrap">
                      {row.criterion}
                    </td>
                    <td className="px-6 py-4 text-slate-400 leading-relaxed">
                      {row.manual}
                    </td>
                    <td className="px-6 py-4 text-slate-100 font-medium leading-relaxed">
                      {row.bulk}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
