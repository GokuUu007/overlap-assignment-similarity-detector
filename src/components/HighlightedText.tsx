import type { ReactNode } from 'react';
import type { MatchedPassage } from '../types/similarity';

interface HighlightedTextProps {
  rawText: string;
  matches: MatchedPassage[];
  side: 'A' | 'B';
  activeMatchId: string | null;
  onSelectMatch: (matchId: string) => void;
  registerSpanRef: (key: string, node: HTMLButtonElement | null) => void;
}

/**
 * Safely slices raw student submission text into pure React fragments using sorted
 * [start, end] character spans. Splits across paragraph breaks so highlighter marks
 * follow prose lines cleanly without boxing blank whitespace. Never uses dangerouslySetInnerHTML.
 */
export function HighlightedText({
  rawText,
  matches,
  side,
  activeMatchId,
  onSelectMatch,
  registerSpanRef,
}: HighlightedTextProps) {
  const ordered = matches
    .map((m) => ({
      match: m,
      span: side === 'A' ? m.spanA : m.spanB,
    }))
    .filter((item) => item.span.end > item.span.start)
    .sort((a, b) => a.span.start - b.span.start);

  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const { match, span } of ordered) {
    const safeStart = Math.max(cursor, span.start);
    const safeEnd = Math.min(rawText.length, span.end);
    if (safeEnd <= safeStart) continue;

    if (safeStart > cursor) {
      nodes.push(
        <span key={`plain-${cursor}`}>{rawText.slice(cursor, safeStart)}</span>
      );
    }

    const isActive = activeMatchId === match.id;
    const refKey = `${side}:${match.id}`;
    const sliceText = rawText.slice(safeStart, safeEnd);
    const segments = sliceText.split(/(\n\n+)/);
    let assignedRef = false;

    segments.forEach((seg, segIdx) => {
      if (!seg) return;
      if (/^\n+$/.test(seg)) {
        nodes.push(<span key={`gap-${match.id}-${segIdx}`}>{seg}</span>);
        return;
      }

      const attachRef = !assignedRef;
      if (attachRef) assignedRef = true;

      nodes.push(
        <button
          key={`hl-${side}-${match.id}-${segIdx}`}
          ref={attachRef ? (el) => registerSpanRef(refKey, el) : undefined}
          type="button"
          onClick={() => onSelectMatch(match.id)}
          aria-pressed={isActive}
          aria-label={`Jump to Match ${match.index}, ${match.matchedWords} matched words`}
          className={`inline text-left align-baseline [box-decoration-break:clone] rounded-[3px] px-1 py-[1px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CE6] ${
            isActive
              ? 'bg-[#FDE5A8] text-[#4A2E07] underline decoration-[#D97706]/70 decoration-2 underline-offset-[3px]'
              : 'bg-[#FDF3D7] text-[#5C3D10] hover:bg-[#FCE9BA]'
          }`}
        >
          {seg}
        </button>
      );
    });

    cursor = safeEnd;
  }

  if (cursor < rawText.length) {
    nodes.push(<span key={`plain-end-${cursor}`}>{rawText.slice(cursor)}</span>);
  }

  return (
    <div className="whitespace-pre-wrap break-words text-[13.5px] leading-[1.78] text-[#3F3F46]">
      {nodes}
    </div>
  );
}
