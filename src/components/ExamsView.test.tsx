import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { AssignmentDataset } from '../types/similarity';
import { ExamsView } from './ExamsView';

test('lists all exam folders with their local save status and submission count', () => {
  const datasets: AssignmentDataset[] = [
    {
      id: 'biology-midterm',
      title: 'Biology Midterm',
      courseCode: 'BIO',
      workspaceName: 'Workspace',
      subtitle: 'PDF import',
      sourceLabel: 'PDF comparison',
      submissions: [
        {
          id: 'student-one',
          studentName: 'Student One',
          filename: 'one.pdf',
          fileType: 'PDF document',
          sizeBytes: 100,
          rawText: 'submission text',
        },
        {
          id: 'student-two',
          studentName: 'Student Two',
          filename: 'two.pdf',
          fileType: 'PDF document',
          sizeBytes: 100,
          rawText: 'submission text',
        },
      ],
    },
    {
      id: 'history-final',
      title: 'History Final',
      courseCode: 'HIS',
      workspaceName: 'Workspace',
      subtitle: 'PDF import',
      sourceLabel: 'PDF comparison',
      submissions: [],
    },
  ];

  const html = renderToStaticMarkup(
    createElement(ExamsView, {
      datasets,
      activeDatasetId: 'biology-midterm',
      savedDatasetIds: ['biology-midterm'],
      onCreateFolder: () => {},
      onOpenFolder: () => {},
      onAddSubmissions: () => {},
      onSaveFolder: async () => {},
    })
  );

  assert.ok(html.includes('Biology Midterm'));
  assert.ok(html.includes('History Final'));
  assert.ok(html.includes('Saved'));
  assert.ok(html.includes('Session only'));
  assert.ok(html.includes('2 submissions'));
});
