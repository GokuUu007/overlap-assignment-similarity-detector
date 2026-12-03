import type {
  ComparisonPair,
  PairFilterTab,
  PairSortField,
  SortDirection,
} from '../../types/similarity';

export interface PairFilterOptions {
  tab: PairFilterTab;
  searchQuery: string;
  reviewThreshold: number;
  reviewedPairIds: Set<string>;
  sortField: PairSortField;
  sortDirection: SortDirection;
}

export function isPairFlagged(pair: ComparisonPair, reviewThreshold: number): boolean {
  return pair.similarityScore >= reviewThreshold;
}

export function filterAndSortPairs(
  pairs: ComparisonPair[],
  options: PairFilterOptions
): ComparisonPair[] {
  const { tab, searchQuery, reviewThreshold, reviewedPairIds, sortField, sortDirection } = options;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = pairs.filter((pair) => {
    const isReviewed = reviewedPairIds.has(pair.id);
    const flagged = isPairFlagged(pair, reviewThreshold);

    if (tab === 'needs_review' && (!flagged || isReviewed)) {
      return false;
    }
    if (tab === 'reviewed' && !isReviewed) {
      return false;
    }

    if (normalizedQuery) {
      const hay = `${pair.submissionA.studentName} ${pair.submissionB.studentName} ${pair.submissionA.filename} ${pair.submissionB.filename}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  const multiplier = sortDirection === 'desc' ? -1 : 1;

  return [...filtered].sort((a, b) => {
    if (sortField === 'similarity') {
      const diff = a.similarityScore - b.similarityScore;
      if (diff !== 0) return diff * multiplier;
      return (a.matchedWords - b.matchedWords) * multiplier;
    }
    if (sortField === 'matched_words') {
      const diff = a.matchedWords - b.matchedWords;
      if (diff !== 0) return diff * multiplier;
      return (a.similarityScore - b.similarityScore) * multiplier;
    }
    const nameDiff = a.submissionA.studentName.localeCompare(b.submissionA.studentName);
    if (nameDiff !== 0) return nameDiff * multiplier;
    return a.submissionB.studentName.localeCompare(b.submissionB.studentName) * multiplier;
  });
}

export function computeReviewCounts(
  pairs: ComparisonPair[],
  reviewThreshold: number,
  reviewedPairIds: Set<string>
): { all: number; flagged: number; needsReview: number; reviewed: number } {
  let flagged = 0;
  let needsReview = 0;
  let reviewed = 0;

  for (const pair of pairs) {
    const isRev = reviewedPairIds.has(pair.id);
    const isFlag = isPairFlagged(pair, reviewThreshold);
    if (isFlag) flagged++;
    if (isRev) reviewed++;
    if (isFlag && !isRev) needsReview++;
  }

  return {
    all: pairs.length,
    flagged,
    needsReview,
    reviewed,
  };
}
