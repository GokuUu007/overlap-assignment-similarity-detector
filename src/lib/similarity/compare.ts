import type {
  ComparisonPair,
  MatchedPassage,
  PassageSpan,
  SeverityLevel,
  TriagedSubmission,
} from '../../types/similarity';

export interface WordToken {
  normalized: string;
  start: number;
  end: number;
}

const DEFAULT_SHINGLE_SIZE = 5;

/**
 * Tokenize raw text into words while preserving exact UTF-16 character offsets
 * so passage highlights align cleanly with original punctuation and line breaks.
 */
export function tokenizeWithOffsets(rawText: string): WordToken[] {
  const tokens: WordToken[] = [];
  const regex = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(rawText)) !== null) {
    const word = match[0];
    tokens.push({
      normalized: word.toLowerCase().replace(/’/g, "'"),
      start: match.index,
      end: match.index + word.length,
    });
  }

  return tokens;
}

/**
 * Build a set of k-word shingles from optional boilerplate/prompt text
 * so quoted assignment prompts can be excluded from similarity scoring.
 */
export function buildBoilerplateShingles(
  boilerplateText: string,
  k: number = DEFAULT_SHINGLE_SIZE
): Set<string> {
  const set = new Set<string>();
  const tokens = tokenizeWithOffsets(boilerplateText);
  if (tokens.length < k) return set;

  for (let i = 0; i <= tokens.length - k; i++) {
    const shingle = tokens
      .slice(i, i + k)
      .map((t) => t.normalized)
      .join(' ');
    set.add(shingle);
  }
  return set;
}

interface ShingleHit {
  indexA: number;
  indexB: number;
}

/**
 * Compare two valid submissions using overlapping k-word shingles + Jaccard index,
 * then merge contiguous or overlapping matched shingles into side-by-side passage spans.
 */
export function compareSubmissionPair(
  submissionA: TriagedSubmission,
  submissionB: TriagedSubmission,
  options?: { k?: number; boilerplateShingles?: Set<string> }
): ComparisonPair {
  const k = options?.k ?? DEFAULT_SHINGLE_SIZE;
  const boilerplate = options?.boilerplateShingles ?? new Set<string>();

  const tokensA = tokenizeWithOffsets(submissionA.rawText);
  const tokensB = tokenizeWithOffsets(submissionB.rawText);

  if (tokensA.length < k || tokensB.length < k) {
    return {
      id: `${submissionA.id}__${submissionB.id}`,
      submissionA,
      submissionB,
      similarityScore: 0,
      matchedWords: 0,
      matches: [],
    };
  }

  const shinglesA = new Map<string, number[]>();
  const uniqueA = new Set<string>();

  for (let i = 0; i <= tokensA.length - k; i++) {
    const spanText = submissionA.rawText.slice(tokensA[i].start, tokensA[i + k - 1].end);
    if (spanText.includes('\n\n')) continue;
    const key = tokensA
      .slice(i, i + k)
      .map((t) => t.normalized)
      .join(' ');
    if (boilerplate.has(key)) continue;
    uniqueA.add(key);
    const list = shinglesA.get(key);
    if (list) list.push(i);
    else shinglesA.set(key, [i]);
  }

  const uniqueB = new Set<string>();
  const hits: ShingleHit[] = [];

  for (let j = 0; j <= tokensB.length - k; j++) {
    const spanText = submissionB.rawText.slice(tokensB[j].start, tokensB[j + k - 1].end);
    if (spanText.includes('\n\n')) continue;
    const key = tokensB
      .slice(j, j + k)
      .map((t) => t.normalized)
      .join(' ');
    if (boilerplate.has(key)) continue;
    uniqueB.add(key);
    const matchesInA = shinglesA.get(key);
    if (matchesInA) {
      for (const idxA of matchesInA) {
        hits.push({ indexA: idxA, indexB: j });
      }
    }
  }

  // Jaccard similarity across unique non-boilerplate shingles
  let intersectionCount = 0;
  for (const key of uniqueA) {
    if (uniqueB.has(key)) intersectionCount++;
  }
  const unionCount = uniqueA.size + uniqueB.size - intersectionCount;
  const rawScore = unionCount === 0 ? 0 : (intersectionCount / unionCount) * 100;
  const similarityScore = Math.min(100, Math.round(rawScore));

  // Merge adjacent / overlapping shingle hits within the same paragraph
  const sortedHits = [...hits].sort((a, b) => a.indexA - b.indexA || a.indexB - b.indexB);

  interface TokenCluster {
    aStart: number;
    aEnd: number;
    bStart: number;
    bEnd: number;
  }

  const clusters: TokenCluster[] = [];

  for (const hit of sortedHits) {
    const hitAEnd = hit.indexA + k - 1;
    const hitBEnd = hit.indexB + k - 1;

    const existing = clusters.find((c) => {
      const closeEnough =
        hit.indexA <= c.aEnd + 2 &&
        hit.indexA >= c.aStart - 1 &&
        hit.indexB <= c.bEnd + 2 &&
        hit.indexB >= c.bStart - 1;
      if (!closeEnough) return false;
      const gapA = submissionA.rawText.slice(tokensA[c.aEnd].end, tokensA[hitAEnd].end);
      const gapB = submissionB.rawText.slice(tokensB[c.bEnd].end, tokensB[hitBEnd].end);
      return !gapA.includes('\n\n') && !gapB.includes('\n\n');
    });

    if (existing) {
      existing.aStart = Math.min(existing.aStart, hit.indexA);
      existing.aEnd = Math.max(existing.aEnd, hitAEnd);
      existing.bStart = Math.min(existing.bStart, hit.indexB);
      existing.bEnd = Math.max(existing.bEnd, hitBEnd);
    } else {
      clusters.push({
        aStart: hit.indexA,
        aEnd: hitAEnd,
        bStart: hit.indexB,
        bEnd: hitBEnd,
      });
    }
  }

  // Deduplicate overlapping clusters on A and exclude short < 8-word shared titles/headers
  const nonOverlappingClusters: TokenCluster[] = [];
  clusters.sort((a, b) => a.aStart - b.aStart || b.aEnd - b.aStart - (a.aEnd - a.aStart));

  for (const c of clusters) {
    const wordLen = Math.min(c.aEnd - c.aStart + 1, c.bEnd - c.bStart + 1);
    if (wordLen < 8) continue;
    const prev = nonOverlappingClusters[nonOverlappingClusters.length - 1];
    if (!prev) {
      nonOverlappingClusters.push(c);
    } else if (c.aStart > prev.aEnd) {
      nonOverlappingClusters.push(c);
    }
  }

  const matches: MatchedPassage[] = nonOverlappingClusters.map((c, idx) => {
    const charStartA = tokensA[c.aStart].start;
    const charEndA = extendToSentencePunctuation(submissionA.rawText, tokensA[c.aEnd].end);
    const charStartB = tokensB[c.bStart].start;
    const charEndB = extendToSentencePunctuation(submissionB.rawText, tokensB[c.bEnd].end);

    const wordsA = c.aEnd - c.aStart + 1;
    const wordsB = c.bEnd - c.bStart + 1;
    const matchedWords = Math.min(wordsA, wordsB);

    const spanA: PassageSpan = { start: charStartA, end: charEndA, wordCount: wordsA };
    const spanB: PassageSpan = { start: charStartB, end: charEndB, wordCount: wordsB };

    const excerpt = submissionA.rawText.slice(charStartA, charEndA).replace(/\s+/g, ' ').trim();
    const previewText = excerpt.length > 72 ? `${excerpt.slice(0, 72)}…` : excerpt;

    return {
      id: `match-${idx + 1}`,
      index: idx + 1,
      spanA,
      spanB,
      matchedWords,
      previewText,
    };
  });

  const matchedWordsTotal = matches.reduce((sum, m) => sum + m.matchedWords, 0);

  return {
    id: `${submissionA.id}__${submissionB.id}`,
    submissionA,
    submissionB,
    similarityScore,
    matchedWords: matchedWordsTotal,
    matches,
  };
}

function extendToSentencePunctuation(text: string, index: number): number {
  const nextChar = text[index];
  if (nextChar === '.' || nextChar === ',' || nextChar === ';' || nextChar === '?' || nextChar === '!') {
    return index + 1;
  }
  return index;
}

export function compareAllSubmissions(
  validSubmissions: TriagedSubmission[],
  options?: { k?: number; boilerplateText?: string }
): ComparisonPair[] {
  const k = options?.k ?? DEFAULT_SHINGLE_SIZE;
  const boilerplateShingles = options?.boilerplateText?.trim()
    ? buildBoilerplateShingles(options.boilerplateText, k)
    : new Set<string>();

  const pairs: ComparisonPair[] = [];
  for (let i = 0; i < validSubmissions.length; i++) {
    for (let j = i + 1; j < validSubmissions.length; j++) {
      pairs.push(
        compareSubmissionPair(validSubmissions[i], validSubmissions[j], {
          k,
          boilerplateShingles,
        })
      );
    }
  }

  return pairs.sort(
    (a, b) =>
      b.similarityScore - a.similarityScore ||
      b.matchedWords - a.matchedWords ||
      a.submissionA.studentName.localeCompare(b.submissionA.studentName)
  );
}

export function getSeverityLevel(score: number, reviewThreshold: number): SeverityLevel {
  if (score >= Math.max(70, reviewThreshold + 20)) return 'high';
  if (score >= reviewThreshold) return 'medium';
  return 'low';
}
