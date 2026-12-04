import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countWords,
  deriveStudentName,
  isSupportedFilename,
  triageAllSubmissions,
} from './triage';
import { compareAllSubmissions, compareSubmissionPair, tokenizeWithOffsets } from './compare';
import { computeReviewCounts, filterAndSortPairs } from './filters';
import { buildComparisonCsv } from './exportCsv';
import { appendSubmissionsToDataset } from './savedComparisons';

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
      {
        id: 'valid-a',
        studentName: 'Student A',
        filename: 'student_a.txt',
        fileType: 'Text document',
        sizeBytes: 120,
        rawText:
          'This student wrote a sufficiently long original assignment for the comparison engine, including a thoughtful introduction, clear supporting evidence, careful analysis, and a concise conclusion that explains the main findings.',
      },
      {
        id: 'valid-b',
        studentName: 'Student B',
        filename: 'student_b.txt',
        fileType: 'Text document',
        sizeBytes: 120,
        rawText:
          'This student wrote a sufficiently long original assignment for the comparison engine, including a thoughtful introduction, clear supporting evidence, careful analysis, and a concise conclusion that explains the main findings.',
      },
      {
        id: 'empty',
        studentName: 'Empty',
        filename: 'empty.txt',
        fileType: 'Text document',
        sizeBytes: 0,
        rawText: '',
      },
      {
        id: 'short',
        studentName: 'Short',
        filename: 'short.txt',
        fileType: 'Text document',
        sizeBytes: 20,
        rawText: 'A short submission.',
      },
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
  assert.equal(valid.length, 2);
  assert.equal(excluded.length, 3);
  assert.equal(excluded[0].status, 'empty');
  assert.equal(excluded[1].status, 'too_short');
  assert.equal(excluded[2].status, 'unsupported');
});

test('character offsets align back to original text slices without corrupting punctuation', () => {
  const text = 'Urban green spaces play a vital role.\n\nSecond paragraph here!';
  const tokens = tokenizeWithOffsets(text);
  assert.equal(text.slice(tokens[0].start, tokens[0].end), 'Urban');
  assert.equal(text.slice(tokens[6].start, tokens[6].end), 'role');
  assert.equal(text.slice(tokens[7].start, tokens[7].end), 'Second');
});

test('highlights shared phrases at the five-word matching threshold', () => {
  const commonPhrase = 'learners develop stronger writing skills through practice';
  const submissionA = {
    id: 'student-a',
    studentName: 'Student A',
    filename: 'student-a.txt',
    fileType: 'Text document',
    sizeBytes: 100,
    rawText: `Alpha sample documents how ${commonPhrase} amid individual supporting evidence and observations about learning habits.`,
    wordCount: 17,
    status: 'valid' as const,
  };
  const submissionB = {
    ...submissionA,
    id: 'student-b',
    studentName: 'Student B',
    filename: 'student-b.txt',
    rawText: `Different example explains why ${commonPhrase} alongside distinct details and arguments about education today.`,
  };

  const pair = compareSubmissionPair(submissionA, submissionB);

  assert.equal(pair.matches.length, 1);
  assert.ok(
    submissionA.rawText.slice(pair.matches[0].spanA.start, pair.matches[0].spanA.end).includes(commonPhrase)
  );
  assert.ok(
    submissionB.rawText.slice(pair.matches[0].spanB.start, pair.matches[0].spanB.end).includes(commonPhrase)
  );
});

test('appending submissions keeps existing files and their original PDFs', async () => {
  const originalPdf = new Blob(['original pdf'], { type: 'application/pdf' });
  const existing = {
    id: 'exam-folder',
    title: 'Midterm',
    courseCode: 'BIO',
    workspaceName: 'Workspace',
    subtitle: 'Local PDF import',
    sourceLabel: 'PDF similarity analysis',
    submissions: [
      {
        id: 'first',
        studentName: 'Student One',
        filename: 'one.pdf',
        fileType: 'PDF document',
        sizeBytes: originalPdf.size,
        rawText: 'first submission',
        originalFile: originalPdf,
      },
    ],
  };
  const added = {
    id: 'second',
    studentName: 'Student Two',
    filename: 'two.pdf',
    fileType: 'PDF document',
    sizeBytes: 2,
    rawText: 'second submission',
  };

  const updated = appendSubmissionsToDataset(existing, [added]);

  assert.deepEqual(
    updated.submissions.map((submission) => submission.id),
    ['first', 'second']
  );
  const restored = structuredClone(updated);
  const restoredPdf = restored.submissions[0].originalFile;
  assert.ok(restoredPdf instanceof Blob);
  assert.equal(await restoredPdf.text(), 'original pdf');
});

test('filterAndSortPairs and CSV export respect reviewed state, search, and privacy', () => {
  const submissions = [
    {
      id: 'student-a',
      studentName: 'Emma Wilson',
      filename: 'emma.txt',
      fileType: 'Text document',
      sizeBytes: 100,
      rawText:
        'Urban green spaces play a vital role in improving the quality of life in modern cities. They provide cleaner air, reduce heat, support local wildlife, and give residents welcoming places to exercise, relax, and connect with their neighbors.',
    },
    {
      id: 'student-b',
      studentName: 'Liam Anderson',
      filename: 'liam.txt',
      fileType: 'Text document',
      sizeBytes: 100,
      rawText:
        'Urban green spaces play a vital role in improving the quality of life in modern cities. They provide cleaner air, reduce heat, support local wildlife, and give residents welcoming places to exercise, relax, and connect with their neighbors.',
    },
  ];
  const { valid } = triageAllSubmissions(submissions, 30);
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
  assert.equal(needsReview.length, 0);

  const searched = filterAndSortPairs(pairs, {
    tab: 'all',
    searchQuery: 'emma',
    reviewThreshold: 40,
    reviewedPairIds: reviewed,
    sortField: 'similarity',
    sortDirection: 'desc',
  });
  assert.ok(searched.length > 0);
  assert.ok(
    searched.every(
      (p) =>
        p.submissionA.studentName.toLowerCase().includes('emma') ||
        p.submissionB.studentName.toLowerCase().includes('emma')
    )
  );

  const csv = buildComparisonCsv(pairs, 40, reviewed);
  assert.ok(csv.includes('Emma Wilson'));
  assert.ok(csv.includes('Reviewed'));
  // Privacy rule: original essay prose must never appear in exported CSV
  assert.equal(csv.includes('Urban green spaces play a vital role'), false);
});
