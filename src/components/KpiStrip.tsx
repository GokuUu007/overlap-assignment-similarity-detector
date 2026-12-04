import { FileText, Columns2, Search, ShieldAlert } from 'lucide-react';

interface KpiStripProps {
  totalSubmissions: number;
  pairsCompared: number;
  flaggedCount: number;
  excludedCount: number;
  reviewThreshold: number;
  minWordThreshold: number;
  excludedExpanded: boolean;
  onClickFlagged: () => void;
  onClickExcluded: () => void;
  onClickTotal: () => void;
}

export function KpiStrip({
  totalSubmissions,
  pairsCompared,
  flaggedCount,
  excludedCount,
  reviewThreshold,
  minWordThreshold,
  excludedExpanded,
  onClickFlagged,
  onClickExcluded,
  onClickTotal,
}: KpiStripProps) {
  return (
    <section
      aria-label="Comparison metrics"
      className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4"
    >
      {/* Card 1: Total submissions */}
      <button
        type="button"
        onClick={onClickTotal}
        className="group text-left rounded-2xl border border-[#EAEBF2] bg-white p-5 hover:border-[#D5CCF2] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CE6]"
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="text-[13px] font-medium text-[#71717A]">Total submissions</span>
          <span className="w-8 h-8 rounded-lg bg-[#F3EFFD] text-[#7C5CE6] flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span
            className="text-[30px] font-bold tracking-[-0.03em] text-[#18181B] tabular-nums leading-none"
            data-testid="kpi-total-submissions"
          >
            {totalSubmissions}
          </span>
        </div>
        <p className="mt-2.5 text-[12px] text-[#8F92A1]">Files in this comparison</p>
      </button>

      {/* Card 2: Pairs compared */}
      <div className="rounded-2xl border border-[#EAEBF2] bg-white p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="text-[13px] font-medium text-[#71717A]">Pairs compared</span>
          <span className="w-8 h-8 rounded-lg bg-[#EEF4FF] text-[#4F6CE1] flex items-center justify-center shrink-0">
            <Columns2 className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span
            className="text-[30px] font-bold tracking-[-0.03em] text-[#18181B] tabular-nums leading-none"
            data-testid="kpi-pairs-compared"
          >
            {pairsCompared}
          </span>
        </div>
        <p className="mt-2.5 text-[12px] text-[#8F92A1]">Valid two-submission combinations checked</p>
      </div>

      {/* Card 3: Flagged for review */}
      <button
        type="button"
        onClick={onClickFlagged}
        className="group text-left rounded-2xl border border-[#EAEBF2] bg-white p-5 hover:border-[#F0D3A8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CE6]"
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="text-[13px] font-medium text-[#71717A]">Flagged for review</span>
          <span className="w-8 h-8 rounded-lg bg-[#FEF5E7] text-[#C87A19] flex items-center justify-center shrink-0">
            <Search className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span
            className="text-[30px] font-bold tracking-[-0.03em] text-[#18181B] tabular-nums leading-none"
            data-testid="kpi-flagged-pairs"
          >
            {flaggedCount}
          </span>
          <span className="text-[13px] font-normal text-[#8F92A1]">
            {flaggedCount === 1 ? 'pair' : 'pairs'}
          </span>
        </div>
        <p className="mt-2.5 text-[12px] text-[#8F92A1] tabular-nums">
          Pairs at or above {reviewThreshold}%
        </p>
      </button>

      {/* Card 4: Excluded files */}
      <button
        type="button"
        onClick={onClickExcluded}
        aria-expanded={excludedExpanded}
        className={`group text-left rounded-2xl border bg-white p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CE6] ${
          excludedExpanded
            ? 'border-[#C9BAF5] bg-[#FDFCFF]'
            : 'border-[#EAEBF2] hover:border-[#D5CCF2]'
        }`}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="text-[13px] font-medium text-[#71717A]">Excluded files</span>
          <span className="w-8 h-8 rounded-lg bg-[#F4F4F7] text-[#71717A] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span
            className="text-[30px] font-bold tracking-[-0.03em] text-[#18181B] tabular-nums leading-none"
            data-testid="kpi-excluded-files"
          >
            {excludedCount}
          </span>
          <span className="text-[13px] font-normal text-[#8F92A1]">
            {excludedCount === 1 ? 'file' : 'files'}
          </span>
        </div>
        <p className="mt-2.5 text-[12px] text-[#8F92A1] tabular-nums">
          Empty or fewer than {minWordThreshold} words
        </p>
      </button>
    </section>
  );
}
