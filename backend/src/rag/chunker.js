import { env } from "../config/env.js";

/**
 * Splits extracted document pages into overlapping text chunks.
 * Keeps documentId, documentName, collectionId, pageNumber, and chunkIndex.
 */
export const chunkDocumentPages = (pages, metadata = {}) => {
  const chunkSize = env.chunkSize || 800;
  const chunkOverlap = env.chunkOverlap || 150;
  const chunks = [];
  let globalChunkIndex = 0;

  for (const page of pages) {
    const text = page.text;
    if (!text || text.length === 0) continue;

    if (text.length <= chunkSize) {
      chunks.push({
        documentId: metadata.documentId,
        documentName: metadata.documentName || "College Document",
        collectionId: metadata.collectionId || null,
        collectionName: metadata.collectionName || "General",
        pageNumber: page.pageNumber || 1,
        chunkIndex: globalChunkIndex++,
        content: text,
        tokenCount: Math.ceil(text.length / 4),
      });
      continue;
    }

    let start = 0;
    while (start < text.length) {
      let end = start + chunkSize;

      // Try to break cleanly at sentence or newline boundaries
      if (end < text.length) {
        const nextPeriod = text.indexOf(". ", end - 100);
        const nextNewline = text.indexOf("\n", end - 100);
        
        if (nextPeriod !== -1 && nextPeriod <= end + 50) {
          end = nextPeriod + 1;
        } else if (nextNewline !== -1 && nextNewline <= end + 50) {
          end = nextNewline;
        }
      }

      const chunkContent = text.slice(start, end).trim();
      if (chunkContent.length > 20) {
        chunks.push({
          documentId: metadata.documentId,
          documentName: metadata.documentName || "College Document",
          collectionId: metadata.collectionId || null,
          collectionName: metadata.collectionName || "General",
          pageNumber: page.pageNumber || 1,
          chunkIndex: globalChunkIndex++,
          content: chunkContent,
          tokenCount: Math.ceil(chunkContent.length / 4),
        });
      }

      start += chunkSize - chunkOverlap;
      if (start >= text.length) break;
    }
  }

  return chunks;
};
