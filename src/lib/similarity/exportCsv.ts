import type { ComparisonPair } from '../../types/similarity';
import { isPairFlagged } from './filters';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildComparisonCsv(
  pairs: ComparisonPair[],
  reviewThreshold: number,
  reviewedPairIds: Set<string>
): string {
  const headers = [
    'Rank',
    'Student A',
    'File A',
    'Student B',
    'File B',
    'Similarity (%)',
    'Matched Words',
    'Shared Passages',
    'Flagged',
    'Review Status',
  ];

  const rows = pairs.map((pair, idx) => {
    const flagged = isPairFlagged(pair, reviewThreshold);
    const reviewed = reviewedPairIds.has(pair.id);
    const status = reviewed ? 'Reviewed' : flagged ? 'Needs review' : 'Below threshold';

    return [
      idx + 1,
      pair.submissionA.studentName,
      pair.submissionA.filename,
      pair.submissionB.studentName,
      pair.submissionB.filename,
      pair.similarityScore,
      pair.matchedWords,
      pair.matches.length,
      flagged ? 'Yes' : 'No',
      status,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export function triggerCsvDownload(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
