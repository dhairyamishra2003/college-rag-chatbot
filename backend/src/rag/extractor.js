import fs from "fs";
import path from "path";
import { createRequire } from "module";
import mammoth from "mammoth";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

/**
 * Normalizes extracted text by removing extra spaces, weird line breaks, and artifacts.
 */
export const normalizeText = (text) => {
  if (!text) return "";
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\t/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*\n/g, "\n\n")
    .trim();
};

/**
 * Extracts text from PDF, DOCX, or TXT file.
 * Returns an array of page/section objects: [{ text, pageNumber }]
 */
export const extractDocumentText = async (filePath, originalName) => {
  const ext = path.extname(originalName || filePath).toLowerCase();
  const pages = [];

  if (ext === ".pdf") {
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);

    const totalPages = pdfData.numpages || 1;
    const fullText = normalizeText(pdfData.text);

    if (totalPages > 1) {
      const rawPages = pdfData.text.split(/\f/);
      if (rawPages.length > 1) {
        rawPages.forEach((pageText, idx) => {
          const cleaned = normalizeText(pageText);
          if (cleaned) {
            pages.push({ pageNumber: idx + 1, text: cleaned });
          }
        });
      }
    }

    if (pages.length === 0) {
      pages.push({ pageNumber: 1, text: fullText });
    }
  } else if (ext === ".docx") {
    const result = await mammoth.extractRawText({ path: filePath });
    const cleaned = normalizeText(result.value);
    pages.push({ pageNumber: 1, text: cleaned });
  } else if (ext === ".txt") {
    const raw = fs.readFileSync(filePath, "utf-8");
    const cleaned = normalizeText(raw);
    pages.push({ pageNumber: 1, text: cleaned });
  } else {
    throw new Error(`Unsupported file type '${ext}'. Only .pdf, .docx, and .txt are supported.`);
  }

  return pages;
};
