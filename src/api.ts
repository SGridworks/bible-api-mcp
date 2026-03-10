/**
 * API client functions for bolls.life and bible-api.com.
 */

import { formatForBibleApi, type ParsedReference } from "./references.js";

const TIMEOUT_MS = 10_000;

// --- Types ---

export interface BollsVerse {
  pk: number;
  verse: number;
  text: string;
  book?: number;
  chapter?: number;
  translation?: string;
}

export interface BollsSearchResult {
  pk: number;
  translation: string;
  book: number;
  chapter: number;
  verse: number;
  text: string;
}

export interface BollsBook {
  bookid: number;
  chronorder: number;
  name: string;
  chapters: number;
}

export interface BollsDictionaryEntry {
  topic: string;
  definition: string;
  lexeme?: string;
  transliteration?: string;
  pronunciation?: string;
  short_definition?: string;
}

export interface BibleApiResponse {
  reference: string;
  verses: Array<{
    book_id: string;
    book_name: string;
    chapter: number;
    verse: number;
    text: string;
  }>;
  text: string;
  translation_id: string;
  translation_name: string;
}

// --- Fetch helpers ---

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetchWithTimeout(url, options);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText} (${url})`);
  }
  return response.json() as Promise<T>;
}

// --- bolls.life API ---

export async function getChapterFromBolls(
  translation: string,
  bookId: number,
  chapter: number
): Promise<BollsVerse[]> {
  return fetchJson<BollsVerse[]>(
    `https://bolls.life/get-text/${translation}/${bookId}/${chapter}/`
  );
}

/**
 * Get specific verses by fetching the chapter and filtering.
 * The bolls.life POST /get-verses/ endpoint has an undocumented body format,
 * so we use the reliable GET chapter endpoint instead.
 */
export async function getVersesFromBolls(
  translation: string,
  bookId: number,
  chapter: number,
  verseStart: number,
  verseEnd: number
): Promise<BollsVerse[]> {
  const allVerses = await getChapterFromBolls(translation, bookId, chapter);
  return allVerses.filter(
    (v) => v.verse >= verseStart && v.verse <= verseEnd
  );
}

export async function searchBolls(
  translation: string,
  query: string,
  page: number
): Promise<BollsSearchResult[]> {
  return fetchJson<BollsSearchResult[]>(
    `https://bolls.life/search/${translation}/?search=${encodeURIComponent(query)}&page=${page}`
  );
}

/**
 * Get a verse in multiple translations by fetching each chapter concurrently.
 * The bolls.life POST /get-parallel-verses/ endpoint format is unreliable,
 * so we fetch each translation's chapter independently.
 */
export async function getParallelVerses(
  translations: string[],
  bookId: number,
  chapter: number,
  verse: number
): Promise<Map<string, BollsVerse | null>> {
  const results = new Map<string, BollsVerse | null>();
  const fetches = translations.map(async (t) => {
    try {
      const allVerses = await getChapterFromBolls(t, bookId, chapter);
      const found = allVerses.find((v) => v.verse === verse) ?? null;
      results.set(t, found);
    } catch {
      results.set(t, null);
    }
  });
  await Promise.all(fetches);
  return results;
}

export async function getBooksFromBolls(
  translation: string
): Promise<BollsBook[]> {
  return fetchJson<BollsBook[]>(
    `https://bolls.life/get-books/${translation}/`
  );
}

export async function getDictionaryFromBolls(
  dictionary: string,
  query: string
): Promise<BollsDictionaryEntry[]> {
  return fetchJson<BollsDictionaryEntry[]>(
    `https://bolls.life/dictionary-definition/${dictionary}/${encodeURIComponent(query)}/`
  );
}

// --- bible-api.com fallback ---

export async function getPassageFromBibleApi(
  ref: ParsedReference,
  translation: string
): Promise<BibleApiResponse> {
  const apiTranslation = translation.toLowerCase() === "kjv" ? "kjv" : "web";
  const refStr = formatForBibleApi(ref);
  return fetchJson<BibleApiResponse>(
    `https://bible-api.com/${refStr}?translation=${apiTranslation}`
  );
}
