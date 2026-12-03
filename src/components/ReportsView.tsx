import { useState } from 'react';
import { BarChart3, Download, Check, Printer } from 'lucide-react';
import type { ComparisonPair } from '../types/similarity';
import { getSeverityLevel } from '../lib/similarity/compare';

interface ReportsViewProps {
  pairs: ComparisonPair[];
  reviewThreshold: number;
  reviewedPairIds: Set<string>;
  flaggedCount: number;
  onExportCsv: () => void;
}

export function ReportsView({
  pairs,
  reviewThreshold,
  reviewedPairIds,
  flaggedCount,
  onExportCsv,
}: ReportsViewProps) {
  const [downloadedRecently, setDownloadedRecently] = useState(false);

  const highCount = pairs.filter(
    (p) => getSeverityLevel(p.similarityScore, reviewThreshold) === 'high'
  ).length;
  const mediumCount = pairs.filter(
    (p) => getSeverityLevel(p.similarityScore, reviewThreshold) === 'medium'
  ).length;
  const lowCount = pairs.length - highCount - mediumCount;

  const reviewedFlaggedCount = pairs.filter(
    (p) => p.similarityScore >= reviewThreshold && reviewedPairIds.has(p.id)
  ).length;

  const handleExport = () => {
    onExportCsv();
    setDownloadedRecently(true);
    window.setTimeout(() => setDownloadedRecently(false), 2600);
  };

  return (
    <section aria-label="Similarity reports" className="space-y-5">
      {/* Primary Export Card matching Figma wireframe */}
      <div className="rounded-2xl border border-[#EAEBF2] bg-white px-6 py-14 flex flex-col items-center text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#F3EFFD] text-[#7C5CE6] flex items-center justify-center mb-5">
          <BarChart3 className="w-6 h-6" />
        </div>

        <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#18181B]">
          Your review, ready to share.
        </h2>
        <p className="mt-2 text-[14px] text-[#71717A] max-w-md tabular-nums">
          Export all {pairs.length} ranked pairs, similarity scores, and review statuses as a CSV.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C5CE6] hover:bg-[#6A4AD6] text-white text-[13.5px] font-semibold transition-colors shadow-xs whitespace-nowrap"
          >
            {downloadedRecently ? (
              <>
                <Check className="w-4 h-4" />
                <span>Report downloaded</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Export comparison report</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E3EC] bg-white hover:bg-[#F7F7FB] text-[#27272A] text-[13.5px] font-medium transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-[#71717A]" />
            <span>Print summary</span>
          </button>
        </div>

        <p className="mt-5 text-[12px] text-[#9CA3AF]">
          Original submission text is never included in your export.
        </p>
      </div>

      {/* Distribution & Review Progress Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#EAEBF2] bg-white p-5">
          <h3 className="text-[14.5px] font-semibold text-[#18181B]">
            Similarity distribution
          </h3>
          <p className="mt-0.5 text-[12.5px] text-[#71717A] tabular-nums">
            Grouped using your {reviewThreshold}% review threshold
          </p>

          <div className="mt-4 space-y-3">
            {[
              {
                label: `High overlap (≥ ${Math.max(70, reviewThreshold + 20)}%)`,
                count: highCount,
                bar: 'bg-[#E25838]',
              },
              {
                label: `Flagged for review (${reviewThreshold}–${Math.max(70, reviewThreshold + 20) - 1}%)`,
                count: mediumCount,
                bar: 'bg-[#E27B38]',
              },
              {
                label: `Low overlap (< ${reviewThreshold}%)`,
                count: lowCount,
                bar: 'bg-[#2EA05D]',
              },
            ].map((row) => {
              const pct = pairs.length > 0 ? Math.round((row.count / pairs.length) * 100) : 0;
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[12.5px] tabular-nums">
                    <span className="text-[#3F3F46]">{row.label}</span>
                    <span className="font-mono font-medium text-[#18181B]">
                      {row.count} {row.count === 1 ? 'pair' : 'pairs'} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#F1F2F7] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${row.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#EAEBF2] bg-white p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-[14.5px] font-semibold text-[#18181B]">
              Educator review progress
            </h3>
            <p className="mt-0.5 text-[12.5px] text-[#71717A]">
              Track which flagged pairs have been inspected by an instructor
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#FAFAFC] border border-[#EFEFF5] p-3.5">
              <div className="text-[12px] text-[#71717A]">Flagged reviewed</div>
              <div className="mt-1 text-[24px] font-bold text-[#18181B] tabular-nums">
                {reviewedFlaggedCount}
                <span className="text-[14px] font-normal text-[#8F92A1]">
                  {' '}
                  / {flaggedCount}
                </span>
              </div>
            </div>
            <div className="rounded-xl bg-[#FAFAFC] border border-[#EFEFF5] p-3.5">
              <div className="text-[12px] text-[#71717A]">Total reviewed</div>
              <div className="mt-1 text-[24px] font-bold text-[#18181B] tabular-nums">
                {reviewedPairIds.size}
                <span className="text-[14px] font-normal text-[#8F92A1]">
                  {' '}
                  / {pairs.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
