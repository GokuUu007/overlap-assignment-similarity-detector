export type SubmissionStatus = 'valid' | 'empty' | 'too_short' | 'unsupported';

export type WorkspaceTab = 'overview' | 'review' | 'exams' | 'submissions' | 'reports';

export type PairFilterTab = 'all' | 'needs_review' | 'reviewed';

export type PairSortField = 'similarity' | 'matched_words' | 'student_name';

export type SortDirection = 'desc' | 'asc';

export interface RawSubmissionInput {
  id: string;
  studentName: string;
  filename: string;
  fileType: string;
  sizeBytes: number;
  rawText: string;
  originalFile?: Blob;
  isSupported?: boolean;
}

export interface TriagedSubmission extends RawSubmissionInput {
  wordCount: number;
  status: SubmissionStatus;
  exclusionReason?: string;
}

export interface PassageSpan {
  start: number;
  end: number;
  wordCount: number;
}

export interface MatchedPassage {
  id: string;
  index: number;
  spanA: PassageSpan;
  spanB: PassageSpan;
  matchedWords: number;
  previewText: string;
}

export interface ComparisonPair {
  id: string;
  submissionA: TriagedSubmission;
  submissionB: TriagedSubmission;
  similarityScore: number; // 0 to 100 integer percentage
  matchedWords: number;
  matches: MatchedPassage[];
}

export interface AssignmentDataset {
  id: string;
  title: string;
  courseCode: string;
  workspaceName: string;
  subtitle: string;
  sourceLabel: string;
  submissions: RawSubmissionInput[];
  defaultBoilerplate?: string;
}

export interface AnalysisSummary {
  totalSubmissions: number;
  validSubmissions: TriagedSubmission[];
  excludedSubmissions: TriagedSubmission[];
  pairs: ComparisonPair[];
  flaggedCount: number;
  reviewedCount: number;
}

export type SeverityLevel = 'high' | 'medium' | 'low';
