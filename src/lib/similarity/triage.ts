import type { RawSubmissionInput, TriagedSubmission } from '../../types/similarity';

const SUPPORTED_EXTENSIONS = new Set(['pdf', 'txt']);

const IGNORED_FILENAMES = new Set(['.ds_store', 'thumbs.db', 'desktop.ini']);

export function getFileExtension(filename: string): string {
  const lower = filename.trim().toLowerCase();
  const parts = lower.split('.');
  if (parts.length < 2) return '';
  return parts[parts.length - 1];
}

export function isSupportedFilename(filename: string): boolean {
  const lower = filename.trim().toLowerCase();
  if (!lower || IGNORED_FILENAMES.has(lower) || lower.startsWith('._')) {
    return false;
  }
  const ext = getFileExtension(lower);
  return SUPPORTED_EXTENSIONS.has(ext);
}

export function getFileFormatLabel(filename: string): string {
  const ext = getFileExtension(filename);
  if (ext === 'pdf') return 'PDF document';
  if (ext === 'txt') return 'Text document';
  return 'Unsupported file';
}

export function countWords(rawText: string): number {
  const trimmed = rawText.trim();
  if (!trimmed) return 0;
  const matches = trimmed.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g);
  return matches ? matches.length : 0;
}

export function deriveStudentName(filename: string): string {
  const base = filename
    .replace(/^.*[\\/]/, '')
    .replace(/\.[^.]+$/, '')
    .replace(/^student_\d+_/i, '')
    .replace(/[_-]+/g, ' ')
    .trim();

  if (!base) return 'Unnamed Student';
  return base
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function triageSubmission(
  input: RawSubmissionInput,
  minWordThreshold: number
): TriagedSubmission {
  const supported =
    typeof input.isSupported === 'boolean'
      ? input.isSupported
      : isSupportedFilename(input.filename);

  if (!supported) {
    return {
      ...input,
      wordCount: 0,
      status: 'unsupported',
      exclusionReason: `Unsupported format — PDF (.pdf) or Text (.txt) only (${input.filename})`,
    };
  }

  const wordCount = countWords(input.rawText);

  if (wordCount === 0) {
    return {
      ...input,
      wordCount: 0,
      status: 'empty',
      exclusionReason: 'Empty file (0 words)',
    };
  }

  if (wordCount < minWordThreshold) {
    return {
      ...input,
      wordCount,
      status: 'too_short',
      exclusionReason: `Too short (${wordCount} ${wordCount === 1 ? 'word' : 'words'} · below ${minWordThreshold}-word minimum)`,
    };
  }

  return {
    ...input,
    wordCount,
    status: 'valid',
  };
}

export function triageAllSubmissions(
  inputs: RawSubmissionInput[],
  minWordThreshold: number
): { valid: TriagedSubmission[]; excluded: TriagedSubmission[] } {
  const valid: TriagedSubmission[] = [];
  const excluded: TriagedSubmission[] = [];

  for (const input of inputs) {
    const result = triageSubmission(input, minWordThreshold);
    if (result.status === 'valid') {
      valid.push(result);
    } else {
      excluded.push(result);
    }
  }

  return { valid, excluded };
}
