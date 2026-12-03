import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Extracts readable text locally from a browser File object containing a PDF.
 * Preserves paragraph breaks across vertical jumps and page boundaries.
 * Throws cleanly on unreadable/corrupt PDFs so the caller can triage them without crashing.
 */
export async function extractTextFromPdfFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  if (buffer.byteLength === 0) {
    return '';
  }

  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const pageParagraphs: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    const lines: string[] = [];
    let currentLine = '';
    let lastY: number | null = null;

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const str = item.str;
      const transform = Array.isArray(item.transform) ? item.transform : null;
      const y: number | null =
        transform && typeof transform[5] === 'number' ? transform[5] : lastY;

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 14) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        // Larger vertical spacing indicates a paragraph break
        if (Math.abs(y - lastY) > 24) {
          lines.push('');
        }
        currentLine = str;
      } else {
        if (currentLine && str && !currentLine.endsWith(' ') && !str.startsWith(' ')) {
          currentLine += ' ';
        }
        currentLine += str;
      }

      if (y !== null) lastY = y;
    }

    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }

    const pageText = lines
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (pageText) {
      pageParagraphs.push(pageText);
    }
  }

  await loadingTask.destroy();
  return pageParagraphs.join('\n\n');
}
