import { Folder, Check, Settings } from 'lucide-react';
import type { AssignmentDataset } from '../types/similarity';

interface AssignmentBannerProps {
  dataset: AssignmentDataset;
  totalSubmissions: number;
  boilerplateEnabled: boolean;
  onOpenSettings: () => void;
}

export function AssignmentBanner({
  dataset,
  totalSubmissions,
  boilerplateEnabled,
  onOpenSettings,
}: AssignmentBannerProps) {
  return (
    <section
      aria-label="Current assignment summary"
      className="rounded-2xl border border-[#E5DDF8] bg-[#F4F0FD] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-11 h-11 rounded-xl bg-[#E7DDFB] text-[#6E4BD8] flex items-center justify-center shrink-0">
          <Folder className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[16px] font-semibold text-[#18181B] tracking-[-0.01em] truncate">
              {dataset.title}
            </h2>
            <span className="font-mono text-[11px] font-medium text-[#6342D1] bg-white/80 border border-[#DFD6F7] px-2 py-0.5 rounded-md whitespace-nowrap">
              {dataset.courseCode}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] text-[#6B6D7D]">
            <span className="tabular-nums">{totalSubmissions} submissions</span>
            <span aria-hidden="true">·</span>
            <span>{dataset.subtitle}</span>
            <span aria-hidden="true">·</span>
            <span>{dataset.sourceLabel}</span>
            {boilerplateEnabled && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#6342D1] font-medium">Prompt stripping active</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EAF7EF] border border-[#CBEBD7] text-[#15803D] text-[12.5px] font-medium whitespace-nowrap">
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Analysis complete</span>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open comparison settings"
          className="p-2 rounded-lg text-[#6B6D7D] hover:text-[#18181B] hover:bg-white/70 transition-colors"
        >
          <Settings className="w-[18px] h-[18px]" />
        </button>
      </div>
    </section>
  );
}
