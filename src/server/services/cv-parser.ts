import { inflateRawSync, inflateSync } from "node:zlib";
import { extractCatalogSkillsFromText } from "./skill-extractor";

function decodePdfLiteralStrings(chunk: string): string[] {
  const parts: string[] = [];
  const matches = chunk.matchAll(/\(([^()\\]*(?:\\.[^()\\]*)*)\)/g);
  for (const m of matches) {
    const cleaned = m[1]
      .replace(/\\([()\\])/g, "$1")
      .replace(/\\n|\\r|\\t/g, " ")
      .trim();
    if (cleaned.length > 0) {
      parts.push(cleaned);
    }
  }
  return parts;
}

/**
 * Extracts readable text from uncompressed or FlateDecode PDF buffers without external binaries.
 */
export function extractTextFromPdfBuffer(buffer: Buffer): string {
  const latin1 = buffer.toString("latin1");
  const chunks: string[] = [];

  // Extract from raw/uncompressed PDF text operators
  chunks.push(...decodePdfLiteralStrings(latin1));

  // Decompress FlateDecode streams when present
  const streamRegex = /stream[\r\n]+([\s\S]*?)[\r\n]*endstream/g;
  for (const match of latin1.matchAll(streamRegex)) {
    const rawStream = Buffer.from(match[1], "latin1");
    let inflated: Buffer | null = null;
    try {
      inflated = inflateSync(rawStream);
    } catch {
      try {
        inflated = inflateRawSync(rawStream);
      } catch {
        inflated = null;
      }
    }
    if (inflated) {
      chunks.push(...decodePdfLiteralStrings(inflated.toString("latin1")));
    }
  }

  // Fallback for plain-text or UTF-8 readable blocks if no PDF literal strings found
  if (chunks.length === 0) {
    return buffer.toString("utf8").replace(/[^\x20-\x7E\u00C0-\u024F\u0600-\u06FF\n]/g, " ");
  }

  return chunks.join(" ");
}

/**
 * Parses CV text and extracts matching catalog skills & inferred career field.
 */
export async function parseCvTextToSkills(rawText: string) {
  return extractCatalogSkillsFromText(rawText, 12);
}
