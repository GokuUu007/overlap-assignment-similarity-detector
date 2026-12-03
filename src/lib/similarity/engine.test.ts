import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countWords,
  deriveStudentName,
  isSupportedFilename,
  triageAllSubmissions,
} from './triage';
import { compareAllSubmissions, tokenizeWithOffsets } from './compare';
import { computeReviewCounts, filterAndSortPairs } from './filters';
import { buildComparisonCsv } from './exportCsv';
import {
  PRD_SAMPLE_CLASS_DATASET,
  URBAN_SUSTAINABILITY_DATASET,
} from '../../data/sampleDatasets';

test('triage accepts PDF and Text files only and filters unsupported, empty, and short files below threshold', () => {
  assert.equal(isSupportedFilename('.DS_Store'), false);
  assert.equal(isSupportedFilename('essay.pdf'), true);
  assert.equal(isSupportedFilename('ESSAY_FINAL.PDF'), true);
  assert.equal(isSupportedFilename('essay.txt'), true);
  assert.equal(isSupportedFilename('notes.TXT'), true);
  assert.equal(isSupportedFilename('essay.docx'), false);
  assert.equal(isSupportedFilename('photo.png'), false);
  assert.equal(countWords(''), 0);
  assert.equal(countWords('I will submit the full assignment tonight.'), 7);
  assert.equal(deriveStudentName('student_01_maya.pdf'), 'Maya');

  const { valid, excluded } = triageAllSubmissions(
    [
      ...URBAN_SUSTAINABILITY_DATASET.submissions,
      {
        id: 'sub-unsupported',
        studentName: 'Wrong Format',
        filename: 'diagram.png',
        fileType: 'Image file',
        sizeBytes: 300,
        rawText: 'Binary image file should be rejected because only PDF and TXT files are allowed.',
      },
    ],
    30
  );
  assert.equal(valid.length, 8);
  assert.equal(excluded.length, 3);
  assert.equal(excluded[0].status, 'empty');
  assert.equal(excluded[1].status, 'too_short');
  assert.equal(excluded[2].status, 'unsupported');
});

test('ENVS 201 dataset matches Figma KPI counts (10 files, 28 pairs, 3 flagged > 40%, 2 excluded)', () => {
  const { valid, excluded } = triageAllSubmissions(
    URBAN_SUSTAINABILITY_DATASET.submissions,
    30
  );
  const pairs = compareAllSubmissions(valid);

  assert.equal(URBAN_SUSTAINABILITY_DATASET.submissions.length, 10);
  assert.equal(pairs.length, 28);
  assert.equal(excluded.length, 2);

  const counts = computeReviewCounts(pairs, 40, new Set());
  assert.equal(counts.flagged, 3);
  assert.equal(counts.needsReview, 3);

  // Top pair should be Emma Wilson & Liam Anderson with ~55-75% similarity and 2 clean paragraph matches
  assert.equal(pairs[0].submissionA.studentName, 'Emma Wilson');
  assert.equal(pairs[0].submissionB.studentName, 'Liam Anderson');
  assert.ok(pairs[0].similarityScore >= 50 && pairs[0].similarityScore <= 80);
  assert.equal(pairs[0].matches.length, 2);
  assert.ok(pairs[0].matches[0].previewText.startsWith('Urban green spaces play a vital role'));
  assert.ok(pairs[0].matches[1].previewText.startsWith('Research has shown that access to green'));
});

test('PRD 9-file sample class excludes false-alarm short files and ranks high/medium/low accurately', () => {
  const { valid, excluded } = triageAllSubmissions(
    PRD_SAMPLE_CLASS_DATASET.submissions,
    30
  );
  assert.equal(valid.length, 6);
  assert.equal(excluded.length, 3);

  const pairs = compareAllSubmissions(valid);
  assert.equal(pairs.length, 15);

  // Maya & Rohan should be #1 with >= 75% similarity
  assert.equal(pairs[0].submissionA.studentName, 'Maya Kapoor');
  assert.equal(pairs[0].submissionB.studentName, 'Rohan Verma');
  assert.ok(pairs[0].similarityScore >= 75);

  // Aisha & Dev should be #2 with medium similarity (35-65%)
  assert.equal(pairs[1].submissionA.studentName, 'Aisha Rahman');
  assert.equal(pairs[1].submissionB.studentName, 'Dev Malhotra');
  assert.ok(pairs[1].similarityScore >= 35 && pairs[1].similarityScore <= 65);

  // Original essays should remain < 10%
  assert.ok(pairs[2].similarityScore < 10);
});

test('character offsets align back to original text slices without corrupting punctuation', () => {
  const text = 'Urban green spaces play a vital role.\n\nSecond paragraph here!';
  const tokens = tokenizeWithOffsets(text);
  assert.equal(text.slice(tokens[0].start, tokens[0].end), 'Urban');
  assert.equal(text.slice(tokens[6].start, tokens[6].end), 'role');
  assert.equal(text.slice(tokens[7].start, tokens[7].end), 'Second');
});

test('filterAndSortPairs and CSV export respect reviewed state, search, and privacy', () => {
  const { valid } = triageAllSubmissions(URBAN_SUSTAINABILITY_DATASET.submissions, 30);
  const pairs = compareAllSubmissions(valid);
  const reviewed = new Set<string>([pairs[0].id]);

  const needsReview = filterAndSortPairs(pairs, {
    tab: 'needs_review',
    searchQuery: '',
    reviewThreshold: 40,
    reviewedPairIds: reviewed,
    sortField: 'similarity',
    sortDirection: 'desc',
  });
  assert.equal(needsReview.length, 2);

  const searched = filterAndSortPairs(pairs, {
    tab: 'all',
    searchQuery: 'olivia',
    reviewThreshold: 40,
    reviewedPairIds: reviewed,
    sortField: 'similarity',
    sortDirection: 'desc',
  });
  assert.ok(searched.length > 0);
  assert.ok(
    searched.every(
      (p) =>
        p.submissionA.studentName.toLowerCase().includes('olivia') ||
        p.submissionB.studentName.toLowerCase().includes('olivia')
    )
  );

  const csv = buildComparisonCsv(pairs, 40, reviewed);
  assert.ok(csv.includes('Emma Wilson'));
  assert.ok(csv.includes('Reviewed'));
  // Privacy rule: original essay prose must never appear in exported CSV
  assert.equal(csv.includes('Urban green spaces play a vital role'), false);
});
