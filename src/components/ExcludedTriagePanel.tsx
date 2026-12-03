import { AlertCircle, ChevronDown, SlidersHorizontal } from 'lucide-react';
import type { TriagedSubmission } from '../types/similarity';

interface ExcludedTriagePanelProps {
  excludedSubmissions: TriagedSubmission[];
  minWordThreshold: number;
  expanded: boolean;
  onToggleExpanded: () => void;
  onOpenSettings: () => void;
}

export function ExcludedTriagePanel({
  excludedSubmissions,
  minWordThreshold,
  expanded,
  onToggleExpanded,
  onOpenSettings,
}: ExcludedTriagePanelProps) {
  if (excludedSubmissions.length === 0) return null;

  return (
    <section
      aria-label="Excluded files edge-case triage"
      className="rounded-2xl border border-[#EAEBF2] bg-white overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={expanded}
          className="flex items-center gap-3 text-left flex-1 min-w-0 group"
        >
          <span className="w-7 h-7 rounded-lg bg-[#FEF5E7] text-[#B86E14] flex items-center justify-center shrink-0">
            <AlertCircle className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <span className="text-[13.5px] font-semibold text-[#18181B]">
              {excludedSubmissions.length}{' '}
              {excludedSubmissions.length === 1 ? 'file excluded' : 'files excluded'} to prevent
              false alarms
            </span>
            <span className="hidden sm:inline text-[12.5px] text-[#71717A] ml-2">
              Unsupported format, empty, or under {minWordThreshold} words
            </span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-[#8F92A1] ml-auto shrink-0 transition-transform duration-150 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6342D1] hover:text-[#4F32B0] px-2.5 py-1.5 rounded-lg hover:bg-[#F4F0FD] transition-colors whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Adjust minimum ({minWordThreshold} words)</span>
        </button>
      </div>

      {expanded && (
        <div className="border-t border-[#F0F1F6] bg-[#FAFAFC] px-5 py-3.5">
          <div className="divide-y divide-[#ECEEF4]">
            {excludedSubmissions.map((file) => (
              <div
                key={file.id}
                className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[13px] font-medium text-[#18181B]">
                    <span className="truncate">{file.studentName}</span>
                    <span className="text-[#A1A1AA]" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-[12px] text-[#71717A] truncate">
                      {file.filename}
                    </span>
                  </div>
                  {file.rawText.trim() && (
                    <p className="mt-0.5 text-[12px] text-[#71717A] italic truncate max-w-2xl">
                      “{file.rawText.trim()}”
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 text-[12px] shrink-0">
                  <span
                    className={`font-medium ${
                      file.status === 'empty'
                        ? 'text-[#B45309]'
                        : file.status === 'too_short'
                          ? 'text-[#C2571A]'
                          : 'text-[#6B7280]'
                    }`}
                  >
                    {file.exclusionReason}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
