#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { parseReference, getBookById, BOOKS, type ParsedReference } from "./references.js";
import {
  getChapterFromBolls,
  getVersesFromBolls,
  searchBolls,
  getParallelVerses,
  getBooksFromBolls,
  getDictionaryFromBolls,
  getPassageFromBibleApi,
  type BollsVerse,
} from "./api.js";

const DEFAULT_TRANSLATION = "NASB";
const PARALLEL_DEFAULTS = ["NASB", "ESV", "NKJV", "KJV"];

// --- Text formatting helpers ---

function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, "");
}

function formatVerses(
  verses: Array<{ verse: number; text: string }>,
  bookName: string,
  chapter: number,
  translation: string
): string {
  const header = `${bookName} ${chapter} (${translation})`;
  const lines = verses.map(
    (v) => `  ${v.verse}. ${stripHtml(v.text).trim()}`
  );
  return `${header}\n${lines.join("\n")}`;
}

// --- MCP Server setup ---

const server = new McpServer({
  name: "bible-api",
  version: "1.0.0",
});

// Tool 1: bible_passage
server.tool(
  "bible_passage",
  "Get a Bible passage by reference. Supports formats like 'John 3:16', 'Gen 1:1-3', '1 John 2:1'. Default translation: NASB.",
  {
    reference: z
      .string()
      .describe("Bible reference (e.g., 'John 3:16', 'Romans 3:23-24', 'Gen 1:1-3', 'Psalm 23')"),
    translation: z
      .string()
      .default(DEFAULT_TRANSLATION)
      .describe("Translation code: NASB, ESV, NKJV, KJV, NIV, NLT, YLT, etc."),
  },
  async ({ reference, translation }) => {
    let parsed: ParsedReference;
    try {
      parsed = parseReference(reference);
    } catch (err) {
      return {
        content: [{ type: "text" as const, text: `Error parsing reference: ${(err as Error).message}` }],
        isError: true,
      };
    }

    try {
      let verses: BollsVerse[];
      if (parsed.verseStart !== undefined) {
        const end = parsed.verseEnd ?? parsed.verseStart;
        verses = await getVersesFromBolls(translation, parsed.bookId, parsed.chapter, parsed.verseStart, end);
      } else {
        verses = await getChapterFromBolls(translation, parsed.bookId, parsed.chapter);
      }

      if (verses.length === 0) {
        throw new Error("No verses returned (translation or reference may be invalid)");
      }

      const text = formatVerses(verses, parsed.bookName, parsed.chapter, translation);
      return { content: [{ type: "text" as const, text }] };
    } catch (bollsError) {
      try {
        const result = await getPassageFromBibleApi(parsed, translation);
        const fallbackNote = `[Fallback: bible-api.com, translation: ${result.translation_name}]\n`;
        const lines = result.verses.map((v) => `  ${v.verse}. ${v.text.trim()}`);
        return { content: [{ type: "text" as const, text: `${fallbackNote}${result.reference}\n${lines.join("\n")}` }] };
      } catch (fallbackError) {
        return {
          content: [{
            type: "text" as const,
            text: `Failed to fetch passage.\nbolls.life: ${(bollsError as Error).message}\nbible-api.com: ${(fallbackError as Error).message}`,
          }],
          isError: true,
        };
      }
    }
  }
);

// Tool 2: bible_search
server.tool(
  "bible_search",
  "Search for text across a Bible translation using bolls.life.",
  {
    query: z.string().describe("Search query text"),
    translation: z.string().default(DEFAULT_TRANSLATION).describe("Translation code (default: NASB)"),
    page: z.number().int().min(1).default(1).describe("Results page number (default: 1)"),
  },
  async ({ query, translation, page }) => {
    try {
      const results = await searchBolls(translation, query, page);

      if (results.length === 0) {
        return {
          content: [{ type: "text" as const, text: `No results found for "${query}" in ${translation} (page ${page}).` }],
        };
      }

      const lines = results.map((r) => {
        const book = getBookById(r.book);
        const bookName = book?.name ?? `Book ${r.book}`;
        return `${bookName} ${r.chapter}:${r.verse} — ${stripHtml(r.text).trim()}`;
      });

      const header = `Search: "${query}" in ${translation} (page ${page}, ${results.length} results)`;
      return { content: [{ type: "text" as const, text: `${header}\n\n${lines.join("\n\n")}` }] };
    } catch (err) {
      return {
        content: [{ type: "text" as const, text: `Search failed: ${(err as Error).message}` }],
        isError: true,
      };
    }
  }
);

// Tool 3: bible_parallel
server.tool(
  "bible_parallel",
  "Get a verse in multiple translations side by side.",
  {
    reference: z.string().describe("Bible reference for a single verse (e.g., 'John 3:16')"),
    translations: z
      .array(z.string())
      .default(PARALLEL_DEFAULTS)
      .describe("Array of translation codes (default: NASB, ESV, NKJV, KJV)"),
  },
  async ({ reference, translations }) => {
    let parsed: ParsedReference;
    try {
      parsed = parseReference(reference);
    } catch (err) {
      return {
        content: [{ type: "text" as const, text: `Error parsing reference: ${(err as Error).message}` }],
        isError: true,
      };
    }

    if (parsed.verseStart === undefined) {
      return {
        content: [{ type: "text" as const, text: "Parallel comparison requires a specific verse (e.g., 'John 3:16'), not a whole chapter." }],
        isError: true,
      };
    }

    try {
      const results = await getParallelVerses(translations, parsed.bookId, parsed.chapter, parsed.verseStart);

      const header = `${parsed.bookName} ${parsed.chapter}:${parsed.verseStart} — Parallel Translations`;
      const lines = translations.map((t) => {
        const verse = results.get(t);
        return verse ? `[${t}] ${stripHtml(verse.text).trim()}` : `[${t}] (not available)`;
      });

      return { content: [{ type: "text" as const, text: `${header}\n\n${lines.join("\n\n")}` }] };
    } catch (err) {
      return {
        content: [{ type: "text" as const, text: `Parallel fetch failed: ${(err as Error).message}` }],
        isError: true,
      };
    }
  }
);

// Tool 4: bible_dictionary
server.tool(
  "bible_dictionary",
  "Look up a word in Brown-Driver-Briggs/Thayer's (BDBT) or Strong's Exhaustive (SECE) dictionary. Accepts Strong's numbers (H1234, G5678) or words.",
  {
    query: z.string().describe("Word or Strong's number to look up (e.g., 'agape', 'H1234', 'G26')"),
    dictionary: z
      .enum(["BDBT", "SECE"])
      .default("BDBT")
      .describe("Dictionary: BDBT (Brown-Driver-Briggs + Thayer's) or SECE (Strong's Exhaustive). Default: BDBT"),
  },
  async ({ query, dictionary }) => {
    try {
      const entries = await getDictionaryFromBolls(dictionary, query);

      if (!entries || entries.length === 0) {
        return {
          content: [{ type: "text" as const, text: `No dictionary entry found for "${query}" in ${dictionary}.` }],
        };
      }

      const sections = entries.map((entry) => {
        const parts: string[] = [];
        parts.push(`Topic: ${entry.topic}`);
        if (entry.lexeme) parts.push(`Lexeme: ${entry.lexeme}`);
        if (entry.transliteration) parts.push(`Transliteration: ${entry.transliteration}`);
        if (entry.pronunciation) parts.push(`Pronunciation: ${entry.pronunciation}`);
        if (entry.short_definition) parts.push(`Short definition: ${entry.short_definition}`);
        parts.push("");
        parts.push(stripHtml(entry.definition).trim());
        return parts.join("\n");
      });

      const header = `Dictionary: ${dictionary} | Query: ${query}`;
      return { content: [{ type: "text" as const, text: `${header}\n\n${sections.join("\n\n---\n\n")}` }] };
    } catch (err) {
      return {
        content: [{ type: "text" as const, text: `Dictionary lookup failed: ${(err as Error).message}` }],
        isError: true,
      };
    }
  }
);

// Tool 5: bible_books
server.tool(
  "bible_books",
  "List all books for a Bible translation with chapter counts.",
  {
    translation: z.string().default(DEFAULT_TRANSLATION).describe("Translation code (default: NASB)"),
  },
  async ({ translation }) => {
    try {
      const books = await getBooksFromBolls(translation);
      const lines = books.map((b) => `${b.bookid}. ${b.name} (${b.chapters} chapters)`);
      const text = `Books in ${translation} (${books.length} books)\n\n${lines.join("\n")}`;
      return { content: [{ type: "text" as const, text }] };
    } catch (err) {
      const lines = BOOKS.map((b) => `${b.id}. ${b.name} (${b.chapters} chapters)`);
      const text = `Books (built-in list, ${BOOKS.length} books)\n[Note: Could not fetch from bolls.life: ${(err as Error).message}]\n\n${lines.join("\n")}`;
      return { content: [{ type: "text" as const, text }] };
    }
  }
);

// --- Start server ---

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Bible API MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
