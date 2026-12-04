import { useEffect, useMemo, useState } from 'react';
import {
  FileText,
  FolderOpen,
  Search,
  X,
  ArrowUpRight,
  AlertCircle,
  Trash2,
  Download,
} from 'lucide-react';
import type { ComparisonPair, TriagedSubmission } from '../types/similarity';
import { getInitials } from '../lib/similarity/triage';

interface SubmissionsViewProps {
  validSubmissions: TriagedSubmission[];
  excludedSubmissions: TriagedSubmission[];
  pairs: ComparisonPair[];
  folderName: string;
  folderSaved: boolean;
  minWordThreshold: number;
  reviewThreshold: number;
  onOpenImportModal: () => void;
  onInspectPair: (pairId: string) => void;
  onDeleteSubmission: (submissionId: string) => void;
}

type SubmissionFilter = 'all' | 'valid' | 'excluded';

export function SubmissionsView({
  validSubmissions,
  excludedSubmissions,
  pairs,
  folderName,
  folderSaved,
  minWordThreshold,
  reviewThreshold,
  onOpenImportModal,
  onInspectPair,
  onDeleteSubmission,
}: SubmissionsViewProps) {
  const [filter, setFilter] = useState<SubmissionFilter>('all');
  const [query, setQuery] = useState('');
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [originalFileUrl, setOriginalFileUrl] = useState<{
    submissionId: string;
    url: string;
  } | null>(null);

  const allSubmissions = useMemo(
    () => [...validSubmissions, ...excludedSubmissions],
    [validSubmissions, excludedSubmissions]
  );

  // Map each valid submission ID to its highest similarity pair
  const topPairBySubmission = useMemo(() => {
    const map = new Map<string, ComparisonPair>();
    for (const p of pairs) {
      const prevA = map.get(p.submissionA.id);
      if (!prevA || p.similarityScore > prevA.similarityScore) {
        map.set(p.submissionA.id, p);
      }
      const prevB = map.get(p.submissionB.id);
      if (!prevB || p.similarityScore > prevB.similarityScore) {
        map.set(p.submissionB.id, p);
      }
    }
    return map;
  }, [pairs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allSubmissions.filter((sub) => {
      if (filter === 'valid' && sub.status !== 'valid') return false;
      if (filter === 'excluded' && sub.status === 'valid') return false;
      if (q) {
        return (
          sub.studentName.toLowerCase().includes(q) ||
          sub.filename.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allSubmissions, filter, query]);

  const previewSubmission = useMemo(
    () => allSubmissions.find((s) => s.id === previewId) ?? null,
    [allSubmissions, previewId]
  );

  useEffect(() => {
    if (!previewSubmission?.originalFile) {
      setOriginalFileUrl(null);
      return;
    }

    const url = URL.createObjectURL(previewSubmission.originalFile);
    setOriginalFileUrl({ submissionId: previewSubmission.id, url });
    return () => URL.revokeObjectURL(url);
  }, [previewSubmission?.id, previewSubmission?.originalFile]);

  const relatedPairs = useMemo(() => {
    if (!previewSubmission || previewSubmission.status !== 'valid') return [];
    return pairs
      .filter(
        (p) =>
          p.submissionA.id === previewSubmission.id ||
          p.submissionB.id === previewSubmission.id
      )
      .slice(0, 5);
  }, [pairs, previewSubmission]);

  const handleDeleteSubmission = (submission: TriagedSubmission) => {
    if (
      !window.confirm(
        `Delete "${submission.filename}" from this comparison? Its related results will be removed.`
      )
    ) {
      return;
    }
    onDeleteSubmission(submission.id);
    if (previewId === submission.id) setPreviewId(null);
  };

  return (
    <section aria-label="Submissions list" className="space-y-4">
      <div className="rounded-2xl border border-[#EAEBF2] bg-white overflow-hidden">
        {/* Card Header */}
        <div className="px-6 py-5 border-b border-[#F0F1F6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-[17px] font-bold text-[#18181B]">All submissions</h2>
              <span className="font-mono tabular-nums text-[12.5px] text-[#71717A]">
                {allSubmissions.length}
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                  folderSaved
                    ? 'bg-[#EAF7EF] text-[#15803D]'
                    : 'bg-[#FEF5E7] text-[#B45309]'
                }`}
              >
                {folderSaved ? 'Saved on this device' : 'Session only'}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-[#71717A] tabular-nums">
              Folder: <span className="font-medium text-[#52525B]">{folderName}</span>. Files under{' '}
              {minWordThreshold} words are excluded to prevent unreliable scores.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenImportModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E2E3EC] bg-white hover:bg-[#F7F7FB] text-[13px] font-medium text-[#18181B] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <FolderOpen className="w-4 h-4 text-[#71717A]" />
            <span>Import files</span>
          </button>
        </div>

        {/* Filter Bar & Search */}
        <div className="px-6 py-3.5 border-b border-[#F0F1F6] bg-[#FAFAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter submissions by status"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFEFF5] self-start"
          >
            {(
              [
                { id: 'all', label: `All (${allSubmissions.length})` },
                { id: 'valid', label: `Analyzed (${validSubmissions.length})` },
                { id: 'excluded', label: `Excluded (${excludedSubmissions.length})` },
              ] as const
            ).map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#18181B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by student or file..."
              aria-label="Filter submissions by student or filename"
              className="w-full pl-9 pr-3 py-1.5 text-[13px] rounded-xl border border-[#E6E7EF] bg-white text-[#18181B] placeholder:text-[#9CA3AF] focus:border-[#7C5CE6] focus:outline-none"
            />
          </div>
        </div>

        {/* Rows */}
        <div className="divide-y divide-[#F1F2F7]">
          {filtered.length === 0 ? (
            <div className="py-14 px-6 text-center">
              <p className="text-[14px] font-medium text-[#27272A]">No submissions found</p>
              <p className="mt-1 text-[12.5px] text-[#71717A]">
                Try clearing your search or switching status filters.
              </p>
            </div>
          ) : (
            filtered.map((sub) => {
              const topPair = topPairBySubmission.get(sub.id);
              const isExcluded = sub.status !== 'valid';

              return (
                <div
                  key={sub.id}
                  className="px-6 py-4 flex items-center gap-3 hover:bg-[#FAF9FE] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewId(sub.id)}
                    className="min-w-0 flex-1 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7C5CE6]"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isExcluded
                            ? 'bg-[#F4F4F7] text-[#8F92A1]'
                            : 'bg-[#F3EFFD] text-[#7C5CE6]'
                        }`}
                      >
                        {isExcluded ? (
                          <AlertCircle className="w-[18px] h-[18px]" />
                        ) : (
                          <FileText className="w-[18px] h-[18px]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[14.5px] font-semibold text-[#18181B] truncate">
                          {sub.studentName}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12.5px] text-[#71717A] tabular-nums">
                          <span>
                            {sub.wordCount} {sub.wordCount === 1 ? 'word' : 'words'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{sub.fileType}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[11.5px] text-[#8F92A1]">
                            {sub.filename}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 self-start sm:self-center">
                      {!isExcluded && topPair && (
                        <span className="text-[12px] text-[#71717A] tabular-nums hidden md:inline">
                          Peak overlap:{' '}
                          <strong
                            className={
                              topPair.similarityScore >= reviewThreshold
                                ? 'text-[#C25A1A] font-semibold'
                                : 'text-[#3F3F46] font-medium'
                            }
                          >
                            {topPair.similarityScore}%
                          </strong>
                        </span>
                      )}

                      {isExcluded ? (
                        <span className="text-[12px] font-medium px-2.5 py-1 rounded-lg bg-[#FEF5E7] text-[#B45309] whitespace-nowrap">
                          {sub.status === 'empty'
                            ? 'Excluded · Empty'
                            : sub.status === 'too_short'
                              ? `Excluded · <${minWordThreshold}w`
                              : 'Excluded · Unsupported'}
                        </span>
                      ) : (
                        <span className="text-[12px] font-medium px-2.5 py-1 rounded-lg bg-[#EAF7EF] text-[#15803D] whitespace-nowrap">
                          Analyzed
                        </span>
                      )}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSubmission(sub)}
                    aria-label={`Delete ${sub.filename}`}
                    title="Delete submission"
                    className="shrink-0 p-2 rounded-lg text-[#8F92A1] hover:text-[#B42318] hover:bg-[#FEF3F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B42318] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Submission Preview Drawer */}
      {previewSubmission && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Submission preview for ${previewSubmission.studentName}`}
        >
          <div
            className="fixed inset-0 bg-[#18181B]/30 backdrop-blur-[1px]"
            onClick={() => setPreviewId(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-xl bg-white h-full shadow-2xl border-l border-[#EAEBF2] flex flex-col">
            <div className="px-6 py-5 border-b border-[#EAEBF2] flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#EFEAFE] text-[#6342D1] font-semibold text-sm flex items-center justify-center shrink-0">
                  {getInitials(previewSubmission.studentName)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-[16px] font-bold text-[#18181B] truncate">
                    {previewSubmission.studentName}
                  </h3>
                  <div className="text-[12.5px] text-[#71717A] tabular-nums truncate">
                    {previewSubmission.filename} · {previewSubmission.wordCount} words
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewId(null)}
                aria-label="Close submission preview"
                className="p-2 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F8] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 overlap-scroll">
              {previewSubmission.status !== 'valid' && (
                <div className="rounded-xl border border-[#F5DFBA] bg-[#FEF9EE] p-4 text-[13px] text-[#92400E]">
                  <div className="font-semibold mb-0.5">Excluded from pairwise scoring</div>
                  <p>{previewSubmission.exclusionReason}</p>
                </div>
              )}

              {previewSubmission.originalFile &&
                originalFileUrl?.submissionId === previewSubmission.id && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6E0F5] bg-[#FAF9FE] p-4">
                    <div>
                      <div className="text-[13px] font-semibold text-[#27272A]">
                        Original PDF{' '}
                        {folderSaved ? 'saved in this folder' : 'available this session'}
                      </div>
                      <p className="mt-0.5 text-[12px] text-[#71717A]">
                        {folderSaved
                          ? 'Available next time on this device. The extracted text below is used for comparison.'
                          : 'Save this exam folder on this device to keep it after closing the app.'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={originalFileUrl.url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-[#DAD3EC] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#5B3CC4] hover:bg-[#F4F0FD]"
                      >
                        Open PDF
                      </a>
                      <a
                        href={originalFileUrl.url}
                        download={previewSubmission.filename}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C5CE6] px-3 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#6A4AD6]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Download
                      </a>
                    </div>
                  </div>
                )}

              <div>
                <div className="text-[12px] font-semibold text-[#71717A] mb-2">
                  Submission text
                </div>
                <div className="rounded-xl border border-[#EAEBF2] bg-[#FAFAFC] p-4 text-[13.5px] leading-[1.7] text-[#27272A] whitespace-pre-wrap">
                  {previewSubmission.rawText.trim() ? (
                    previewSubmission.rawText
                  ) : (
                    <span className="italic text-[#8F92A1]">
                      This file contains no readable text (empty or image-only document).
                    </span>
                  )}
                </div>
              </div>

              {relatedPairs.length > 0 && (
                <div>
                  <div className="text-[12px] font-semibold text-[#71717A] mb-2.5">
                    Top comparison pairs
                  </div>
                  <div className="rounded-xl border border-[#EAEBF2] divide-y divide-[#F0F1F6] overflow-hidden">
                    {relatedPairs.map((pair) => {
                      const other =
                        pair.submissionA.id === previewSubmission.id
                          ? pair.submissionB
                          : pair.submissionA;
                      return (
                        <div
                          key={pair.id}
                          className="px-4 py-3 flex items-center justify-between gap-3 bg-white"
                        >
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-medium text-[#18181B] truncate">
                              vs. {other.studentName}
                            </div>
                            <div className="text-[12px] text-[#71717A] tabular-nums">
                              {pair.similarityScore}% similarity · {pair.matchedWords} matched
                              words
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewId(null);
                              onInspectPair(pair.id);
                            }}
                            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#6342D1] hover:text-[#4C2FB0] px-2.5 py-1.5 rounded-lg hover:bg-[#F4F0FD] transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>Compare</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
