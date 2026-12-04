import { useEffect, useRef, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Download,
  ChevronRight,
  Check,
  Info,
  ArrowDown,
  ArrowUp,
  Printer,
  X,
} from 'lucide-react';
import type {
  ComparisonPair,
  PairFilterTab,
  PairSortField,
  SortDirection,
} from '../types/similarity';
import { getInitials } from '../lib/similarity/triage';
import { getSeverityLevel } from '../lib/similarity/compare';
import { HighlightedText } from './HighlightedText';

interface ComparisonWorkspaceProps {
  headingTitle: string;
  allPairsCount: number;
  visiblePairs: ComparisonPair[];
  selectedPair: ComparisonPair | null;
  onSelectPair: (pairId: string) => void;
  filterTab: PairFilterTab;
  onChangeFilterTab: (tab: PairFilterTab) => void;
  needsReviewCount: number;
  reviewedCount: number;
  searchQuery: string;
  onChangeSearchQuery: (query: string) => void;
  sortField: PairSortField;
  sortDirection: SortDirection;
  onChangeSortField: (field: PairSortField) => void;
  onToggleSortDirection: () => void;
  reviewThreshold: number;
  reviewedPairIds: Set<string>;
  onToggleReviewed: (pairId: string) => void;
  onExportCsv: () => void;
}

export function ComparisonWorkspace({
  headingTitle,
  allPairsCount,
  visiblePairs,
  selectedPair,
  onSelectPair,
  filterTab,
  onChangeFilterTab,
  needsReviewCount,
  reviewedCount,
  searchQuery,
  onChangeSearchQuery,
  sortField,
  sortDirection,
  onChangeSortField,
  onToggleSortDirection,
  reviewThreshold,
  reviewedPairIds,
  onToggleReviewed,
  onExportCsv,
}: ComparisonWorkspaceProps) {
  const [activeMatchId, setActiveMatchId] = useState<string | null>(null);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const sortMenuRef = useRef<HTMLDivElement>(null);
  const spanRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const paneRefs = useRef<Record<'A' | 'B', HTMLDivElement | null>>({ A: null, B: null });

  // Reset active match whenever selected pair changes
  useEffect(() => {
    setActiveMatchId(selectedPair?.matches[0]?.id ?? null);
  }, [selectedPair?.id]);

  // Global Cmd/Ctrl + K focuses student search input
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) {
        setSortMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const registerSpanRef = (key: string, node: HTMLButtonElement | null) => {
    if (node) {
      spanRefs.current.set(key, node);
    } else {
      spanRefs.current.delete(key);
    }
  };

  const handleSelectMatch = (matchId: string) => {
    setActiveMatchId(matchId);
    (['A', 'B'] as const).forEach((side) => {
      const pane = paneRefs.current[side];
      const node = spanRefs.current.get(`${side}:${matchId}`);
      if (!pane || !node) return;

      const paneRect = pane.getBoundingClientRect();
      const nodeRect = node.getBoundingClientRect();
      const top =
        pane.scrollTop +
        nodeRect.top -
        paneRect.top -
        (pane.clientHeight - nodeRect.height) / 2;
      pane.scrollTo({ top, behavior: 'smooth' });
    });
  };

  const registerPaneRef = (side: 'A' | 'B', node: HTMLDivElement | null) => {
    paneRefs.current[side] = node;
  };

  const getScoreColors = (score: number) => {
    const level = getSeverityLevel(score, reviewThreshold);
    if (level === 'high') {
      return {
        badgeBg: 'bg-[#FFF0EE]',
        badgeText: 'text-[#C84326]',
        bar: 'bg-[#E25838]',
        label: 'High overlap',
      };
    }
    if (level === 'medium') {
      return {
        badgeBg: 'bg-[#FEF4EC]',
        badgeText: 'text-[#C25A1A]',
        bar: 'bg-[#E27B38]',
        label: 'Needs review',
      };
    }
    return {
      badgeBg: 'bg-[#EFFAF3]',
      badgeText: 'text-[#1E7E45]',
      bar: 'bg-[#2EA05D]',
      label: 'Low overlap',
    };
  };

  const selectedIsReviewed = selectedPair ? reviewedPairIds.has(selectedPair.id) : false;

  return (
    <section aria-label="Comparison results workspace" className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-[18px] font-bold tracking-[-0.02em] text-[#18181B]">
            {headingTitle}
          </h2>
          <span className="font-mono tabular-nums text-[12.5px] text-[#71717A]">
            {allPairsCount} {allPairsCount === 1 ? 'pair' : 'pairs'}
          </span>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[#52525B] hover:text-[#18181B] px-3 py-1.5 rounded-lg hover:bg-[#EFEFF5] transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4 text-[#71717A]" />
          <span>Export report</span>
        </button>
      </div>

      <div
        role="note"
        aria-label="How to read similarity results"
        className="flex items-start gap-2.5 rounded-xl border border-[#E6E0F5] bg-[#F8F6FD] px-4 py-3 text-[12.5px] leading-relaxed text-[#5F5B6E]"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7452DA]" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-[#363244]">How to read this:</strong> Each row
          compares the two named submissions. The score shows how much their unique 5-word phrases
          overlap—not the percentage of an essay copied or proof of misconduct. Select a pair to see
          its matching passages highlighted in both submissions.
        </p>
      </div>

      {/* Master-Detail Split Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left Panel: Ranked Pair List */}
        <div className="xl:col-span-5 rounded-2xl border border-[#EAEBF2] bg-white flex flex-col overflow-hidden min-h-[540px] max-h-[680px]">
          {/* Filter Tabs + Sort Control */}
          <div className="px-4 pt-3.5 border-b border-[#F0F1F6] flex items-center justify-between gap-2">
            <div role="tablist" aria-label="Filter submission pairs" className="flex items-center gap-4">
              {(
                [
                  { id: 'all', label: 'All pairs' },
                  { id: 'needs_review', label: 'Needs review', count: needsReviewCount },
                  { id: 'reviewed', label: 'Reviewed', count: reviewedCount },
                ] as const
              ).map((t) => {
                const active = filterTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeFilterTab(t.id)}
                    className={`relative pb-3 text-[13px] font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                      active ? 'text-[#6342D1]' : 'text-[#71717A] hover:text-[#18181B]'
                    }`}
                  >
                    <span>{t.label}</span>
                    {'count' in t && typeof t.count === 'number' && (
                      <span
                        className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded ${
                          active
                            ? 'bg-[#F3EFFD] text-[#6342D1]'
                            : 'bg-[#F4F4F8] text-[#71717A]'
                        }`}
                      >
                        {t.count}
                      </span>
                    )}
                    {active && (
                      <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#7C5CE6] rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Sort Popover */}
            <div className="relative pb-2.5" ref={sortMenuRef}>
              <button
                type="button"
                onClick={() => setSortMenuOpen((prev) => !prev)}
                aria-label="Sort submission pairs"
                aria-expanded={sortMenuOpen}
                className="p-1.5 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F8] transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>

              {sortMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-1 w-48 z-30 rounded-xl border border-[#E4E5EE] bg-white shadow-lg shadow-slate-900/5 p-1.5"
                >
                  <div className="px-2.5 py-1 text-[11px] font-medium text-[#71717A]">
                    Sort pairs by
                  </div>
                  {(
                    [
                      { id: 'similarity', label: 'Similarity score' },
                      { id: 'matched_words', label: 'Matched words' },
                      { id: 'student_name', label: 'Student name' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onChangeSortField(opt.id);
                        setSortMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] transition-colors ${
                        sortField === opt.id
                          ? 'bg-[#F3EFFD] text-[#5B3CC4] font-medium'
                          : 'text-[#3F3F46] hover:bg-[#F7F7FB]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {sortField === opt.id && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Search Input */}
          <div className="p-3.5 border-b border-[#F0F1F6]">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[#A1A1AA] absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onChangeSearchQuery(e.target.value)}
                placeholder="Search by student name..."
                aria-label="Search by student name"
                className="w-full pl-9 pr-14 py-2 text-[13px] rounded-xl border border-[#E6E7EF] bg-[#FAFAFC] text-[#18181B] placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#7C5CE6] focus:outline-none transition-colors"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onChangeSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 p-1 rounded text-[#71717A] hover:text-[#18181B]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="absolute right-2.5 font-mono text-[10.5px] text-[#9CA3AF] border border-[#E4E5EE] bg-white px-1.5 py-0.5 rounded-md pointer-events-none">
                  ⌘K
                </kbd>
              )}
            </div>
          </div>

          {/* Table Column Header */}
          <div className="px-4 py-2.5 bg-[#FAFAFC] border-b border-[#F0F1F6] flex items-center justify-between text-[11px] font-medium tracking-[0.04em] text-[#8F92A1]">
            <span>Submission pair</span>
            <button
              type="button"
              onClick={onToggleSortDirection}
              className="inline-flex items-center gap-1 hover:text-[#18181B] transition-colors"
              aria-label={`Sort by similarity ${sortDirection === 'desc' ? 'ascending' : 'descending'}`}
            >
              <span>Similarity</span>
              {sortDirection === 'desc' ? (
                <ArrowDown className="w-3 h-3" />
              ) : (
                <ArrowUp className="w-3 h-3" />
              )}
            </button>
          </div>

          {/* Scrollable Pairs List */}
          <div
            className="flex-1 overflow-y-auto divide-y divide-[#F1F2F7] overlap-scroll"
            data-testid="pairs-list"
          >
            {visiblePairs.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-14 px-6">
                <p className="text-[14px] font-medium text-[#27272A]">
                  No matching submission pairs
                </p>
                <p className="mt-1 text-[12.5px] text-[#71717A] max-w-xs">
                  {searchQuery
                    ? `No pairs include “${searchQuery}” under the current filter.`
                    : filterTab === 'reviewed'
                      ? 'Pairs you mark as reviewed will appear here.'
                      : filterTab === 'needs_review'
                        ? `No pairs are at or above the ${reviewThreshold}% review threshold.`
                        : 'At least two eligible submissions are needed to create a pair.'}
                </p>
                {(searchQuery || filterTab !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      onChangeSearchQuery('');
                      onChangeFilterTab('all');
                    }}
                    className="mt-3 text-[12.5px] font-medium text-[#6342D1] hover:text-[#4E31AD]"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            ) : (
              visiblePairs.map((pair, idx) => {
                const isSelected = selectedPair?.id === pair.id;
                const isReviewed = reviewedPairIds.has(pair.id);
                const colors = getScoreColors(pair.similarityScore);
                const rankLabel = String(idx + 1).padStart(2, '0');

                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => onSelectPair(pair.id)}
                    aria-label={`Compare ${pair.submissionA.studentName}, file ${pair.submissionA.filename}, with ${pair.submissionB.studentName}, file ${pair.submissionB.filename}: ${pair.similarityScore}% similarity`}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7C5CE6] ${
                      isSelected ? 'bg-[#F4F0FD]' : 'bg-white hover:bg-[#FAF9FE]'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`font-mono tabular-nums text-[11px] pt-0.5 w-5 shrink-0 ${
                          isSelected ? 'text-[#7C5CE6] font-semibold' : 'text-[#A1A1AA]'
                        }`}
                      >
                        {rankLabel}
                      </span>
                      <div className="min-w-0">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            className="truncate text-[13.5px] font-semibold text-[#18181B]"
                            title={pair.submissionA.studentName}
                          >
                            {pair.submissionA.studentName}
                          </span>
                          <span className="shrink-0 text-[11px] font-medium text-[#8F92A1]">
                            vs
                          </span>
                          <span
                            className="truncate text-[13.5px] font-semibold text-[#18181B]"
                            title={pair.submissionB.studentName}
                          >
                            {pair.submissionB.studentName}
                          </span>
                          {isReviewed && (
                            <span
                              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#15803D]"
                              title="Reviewed"
                            >
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                        <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1 text-[10.5px] text-[#8F92A1]">
                          <span className="truncate" title={pair.submissionA.filename}>
                            {pair.submissionA.filename}
                          </span>
                          <span aria-hidden="true">vs</span>
                          <span className="truncate" title={pair.submissionB.filename}>
                            {pair.submissionB.filename}
                          </span>
                        </div>
                        {pair.matchedWords > 0 && (
                          <div className="mt-1 text-[11px] text-[#71717A] tabular-nums">
                            {pair.matchedWords} shared words in {pair.matches.length}{' '}
                            {pair.matches.length === 1 ? 'passage' : 'passages'}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="flex flex-col items-end gap-1.5 w-[56px]">
                        <span
                          className={`font-mono tabular-nums text-[12px] font-semibold px-2 py-0.5 rounded-md ${colors.badgeBg} ${colors.badgeText}`}
                        >
                          {pair.similarityScore}%
                        </span>
                        <div className="w-full h-[3px] rounded-full bg-[#ECEEF4] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${colors.bar}`}
                            style={{ width: `${Math.max(pair.similarityScore, 4)}%` }}
                          />
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-[#7C5CE6]' : 'text-[#C8CAD6]'
                        }`}
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* List Footer */}
          <div className="px-4 py-2.5 border-t border-[#F0F1F6] bg-[#FAFAFC] flex items-center justify-between text-[11.5px] text-[#8F92A1] tabular-nums">
            <span>
              Showing {visiblePairs.length} of {allPairsCount} pairs
            </span>
            <span>
              Sorted by{' '}
              {sortField === 'similarity'
                ? 'similarity'
                : sortField === 'matched_words'
                  ? 'matched words'
                  : 'student name'}
            </span>
          </div>
        </div>

        {/* Right Panel: Side-by-Side Passage Comparison */}
        <div className="xl:col-span-7 rounded-2xl border border-[#EAEBF2] bg-white flex flex-col overflow-hidden min-h-[540px] max-h-[680px]">
          {!selectedPair ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-10">
              <p className="text-[15px] font-semibold text-[#18181B]">
                Select a pair to inspect passages
              </p>
              <p className="mt-1.5 text-[13px] text-[#71717A] max-w-sm">
                Choose any student pair on the left to review their submissions side by side with
                synchronized passage highlights.
              </p>
            </div>
          ) : (
            <>
              {/* Inspector Top Header */}
              <div className="px-5 pt-5 pb-3.5 border-b border-[#F0F1F6]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-medium tracking-[0.06em] text-[#8F92A1]">
                      A closer look
                    </div>
                    <h3 className="mt-0.5 text-[17px] font-bold text-[#18181B] tracking-[-0.015em]">
                      Passage comparison
                    </h3>
                    <p className="mt-1 max-w-[420px] text-[12px] leading-relaxed text-[#71717A]">
                      {selectedPair.submissionA.studentName} ({selectedPair.submissionA.filename})
                      {' '}vs.{' '}
                      {selectedPair.submissionB.studentName} ({selectedPair.submissionB.filename})
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {(() => {
                      const c = getScoreColors(selectedPair.similarityScore);
                      return (
                        <div
                          className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-[12.5px] font-semibold tabular-nums ${c.badgeBg} ${c.badgeText}`}
                          data-testid="active-pair-score"
                        >
                          <span>{selectedPair.similarityScore}% match</span>
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                          <span className="font-medium">{c.label}</span>
                        </div>
                      );
                    })()}

                    <button
                      type="button"
                      onClick={() => window.print()}
                      aria-label="Print passage comparison"
                      className="p-2 rounded-lg border border-[#EAEBF2] text-[#71717A] hover:text-[#18181B] hover:bg-[#F7F7FB] transition-colors no-print"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Highlight Legend + Clickable Match Jump Navigation */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 text-[12px] text-[#71717A]">
                    <span
                      className="w-3 h-3 rounded-[3px] bg-[#FDE68A] border border-[#D97706] inline-block shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {selectedPair.matches.length > 0
                        ? `${selectedPair.matches.length} shared ${selectedPair.matches.length === 1 ? 'passage' : 'passages'} highlighted (${selectedPair.matchedWords} shared words)`
                        : 'No contiguous shared passages detected between these submissions'}
                    </span>
                  </div>

                  {selectedPair.matches.length > 0 && (
                    <div
                      className="flex flex-wrap items-center gap-1.5"
                      role="group"
                      aria-label="Jump to matched passage"
                    >
                      {selectedPair.matches.map((m) => {
                        const isActive = activeMatchId === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => handleSelectMatch(m.id)}
                            aria-pressed={isActive}
                            className={`px-2.5 py-1 rounded-lg text-[12px] font-medium transition-colors whitespace-nowrap tabular-nums ${
                              isActive
                                ? 'bg-[#7C5CE6] text-white'
                                : 'bg-[#F4F0FD] text-[#5B3CC4] hover:bg-[#E9E0FB]'
                            }`}
                          >
                            Match #{m.index} ({m.matchedWords}w)
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Side-by-Side Essay Columns */}
              <div
                className="flex-1 min-h-0 overflow-x-auto overflow-y-hidden overlap-scroll"
                role="group"
                aria-label="Side-by-side submissions"
              >
                <div className="grid h-full min-w-[560px] grid-cols-2 divide-x divide-[#EAEBF2]">
                  {/* Student A Column */}
                  <div className="flex min-w-0 flex-col min-h-0 overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-[#F0F1F6] bg-[#FCFCFE] flex items-center gap-3 shrink-0">
                      <div className="w-8 h-8 rounded-full bg-[#EFEAFE] text-[#6342D1] text-[11.5px] font-semibold flex items-center justify-center shrink-0">
                        {getInitials(selectedPair.submissionA.studentName)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-[#18181B] truncate">
                          {selectedPair.submissionA.studentName}
                        </div>
                        <div className="text-[11.5px] text-[#8F92A1] tabular-nums truncate">
                          Submission A · {selectedPair.submissionA.wordCount} words
                        </div>
                        <div className="text-[11px] text-[#8F92A1] truncate">
                          {selectedPair.submissionA.filename}
                        </div>
                      </div>
                    </div>
                    <div
                      ref={(node) => registerPaneRef('A', node)}
                      className="flex-1 overflow-y-auto px-5 py-4 overlap-scroll"
                      data-testid="pane-submission-a"
                    >
                      <HighlightedText
                        rawText={selectedPair.submissionA.rawText}
                        matches={selectedPair.matches}
                        side="A"
                        activeMatchId={activeMatchId}
                        onSelectMatch={handleSelectMatch}
                        registerSpanRef={registerSpanRef}
                      />
                    </div>
                  </div>

                  {/* Student B Column */}
                  <div className="flex min-w-0 flex-col min-h-0 overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-[#F0F1F6] bg-[#FCFCFE] flex items-center gap-3 shrink-0">
                      <div className="w-8 h-8 rounded-full bg-[#EEF2FF] text-[#4F6CE1] text-[11.5px] font-semibold flex items-center justify-center shrink-0">
                        {getInitials(selectedPair.submissionB.studentName)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-[#18181B] truncate">
                          {selectedPair.submissionB.studentName}
                        </div>
                        <div className="text-[11.5px] text-[#8F92A1] tabular-nums truncate">
                          Submission B · {selectedPair.submissionB.wordCount} words
                        </div>
                        <div className="text-[11px] text-[#8F92A1] truncate">
                          {selectedPair.submissionB.filename}
                        </div>
                      </div>
                    </div>
                    <div
                      ref={(node) => registerPaneRef('B', node)}
                      className="flex-1 overflow-y-auto px-5 py-4 overlap-scroll"
                      data-testid="pane-submission-b"
                    >
                      <HighlightedText
                        rawText={selectedPair.submissionB.rawText}
                        matches={selectedPair.matches}
                        side="B"
                        activeMatchId={activeMatchId}
                        onSelectMatch={handleSelectMatch}
                        registerSpanRef={registerSpanRef}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Inspector Footer */}
              <div className="px-5 py-3.5 border-t border-[#F0F1F6] bg-[#FAFAFC] flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 text-[12px] text-[#8F92A1]">
                  <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Similarity is a signal, not a verdict.</span>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleReviewed(selectedPair.id)}
                  aria-pressed={selectedIsReviewed}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    selectedIsReviewed
                      ? 'bg-[#EAF7EF] border-[#BBE5CB] text-[#15803D] hover:bg-[#DEF2E6]'
                      : 'bg-white border-[#DFDFE8] text-[#27272A] hover:border-[#C5B5F2] hover:text-[#5B3CC4]'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{selectedIsReviewed ? 'Reviewed' : 'Mark reviewed'}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
