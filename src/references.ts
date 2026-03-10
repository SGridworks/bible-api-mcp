/**
 * Bible book name/abbreviation mapping and reference parsing.
 * Maps common names and abbreviations to bolls.life book numbers (1-66).
 */

interface BookInfo {
  id: number;
  name: string;
  abbrevs: string[];
  chapters: number;
}

const BOOKS: BookInfo[] = [
  { id: 1, name: "Genesis", abbrevs: ["gen", "ge", "gn"], chapters: 50 },
  { id: 2, name: "Exodus", abbrevs: ["exod", "exo", "ex"], chapters: 40 },
  { id: 3, name: "Leviticus", abbrevs: ["lev", "le", "lv"], chapters: 27 },
  { id: 4, name: "Numbers", abbrevs: ["num", "nu", "nm", "nb"], chapters: 36 },
  { id: 5, name: "Deuteronomy", abbrevs: ["deut", "deu", "dt"], chapters: 34 },
  { id: 6, name: "Joshua", abbrevs: ["josh", "jos", "jsh"], chapters: 24 },
  { id: 7, name: "Judges", abbrevs: ["judg", "jdg", "jg", "jdgs"], chapters: 21 },
  { id: 8, name: "Ruth", abbrevs: ["ruth", "rth", "ru"], chapters: 4 },
  { id: 9, name: "1 Samuel", abbrevs: ["1sam", "1sa", "1samuel", "1sm", "isam", "isa"], chapters: 31 },
  { id: 10, name: "2 Samuel", abbrevs: ["2sam", "2sa", "2samuel", "2sm", "iisam"], chapters: 24 },
  { id: 11, name: "1 Kings", abbrevs: ["1kgs", "1ki", "1kings", "1kin", "ikgs"], chapters: 22 },
  { id: 12, name: "2 Kings", abbrevs: ["2kgs", "2ki", "2kings", "2kin", "iikgs"], chapters: 25 },
  { id: 13, name: "1 Chronicles", abbrevs: ["1chr", "1ch", "1chronicles", "1chron", "ichr"], chapters: 29 },
  { id: 14, name: "2 Chronicles", abbrevs: ["2chr", "2ch", "2chronicles", "2chron", "iichr"], chapters: 36 },
  { id: 15, name: "Ezra", abbrevs: ["ezra", "ezr"], chapters: 10 },
  { id: 16, name: "Nehemiah", abbrevs: ["neh", "ne"], chapters: 13 },
  { id: 17, name: "Esther", abbrevs: ["esth", "est", "es"], chapters: 10 },
  { id: 18, name: "Job", abbrevs: ["job", "jb"], chapters: 42 },
  { id: 19, name: "Psalms", abbrevs: ["ps", "psa", "psm", "pss", "psalm", "psalms"], chapters: 150 },
  { id: 20, name: "Proverbs", abbrevs: ["prov", "pro", "prv", "pr"], chapters: 31 },
  { id: 21, name: "Ecclesiastes", abbrevs: ["eccl", "ecc", "ec", "eccles"], chapters: 12 },
  { id: 22, name: "Song of Solomon", abbrevs: ["song", "sos", "so", "songs", "songofsolomon", "songofsongs", "ss", "canticles", "cant"], chapters: 8 },
  { id: 23, name: "Isaiah", abbrevs: ["isa", "is"], chapters: 66 },
  { id: 24, name: "Jeremiah", abbrevs: ["jer", "je", "jr"], chapters: 52 },
  { id: 25, name: "Lamentations", abbrevs: ["lam", "la"], chapters: 5 },
  { id: 26, name: "Ezekiel", abbrevs: ["ezek", "eze", "ezk"], chapters: 48 },
  { id: 27, name: "Daniel", abbrevs: ["dan", "da", "dn"], chapters: 12 },
  { id: 28, name: "Hosea", abbrevs: ["hos", "ho"], chapters: 14 },
  { id: 29, name: "Joel", abbrevs: ["joel", "jl"], chapters: 3 },
  { id: 30, name: "Amos", abbrevs: ["amos", "am"], chapters: 9 },
  { id: 31, name: "Obadiah", abbrevs: ["obad", "ob"], chapters: 1 },
  { id: 32, name: "Jonah", abbrevs: ["jonah", "jon", "jnh"], chapters: 4 },
  { id: 33, name: "Micah", abbrevs: ["mic", "mc"], chapters: 7 },
  { id: 34, name: "Nahum", abbrevs: ["nah", "na"], chapters: 3 },
  { id: 35, name: "Habakkuk", abbrevs: ["hab", "hb"], chapters: 3 },
  { id: 36, name: "Zephaniah", abbrevs: ["zeph", "zep", "zp"], chapters: 3 },
  { id: 37, name: "Haggai", abbrevs: ["hag", "hg"], chapters: 2 },
  { id: 38, name: "Zechariah", abbrevs: ["zech", "zec", "zc"], chapters: 14 },
  { id: 39, name: "Malachi", abbrevs: ["mal", "ml"], chapters: 4 },
  { id: 40, name: "Matthew", abbrevs: ["matt", "mat", "mt"], chapters: 28 },
  { id: 41, name: "Mark", abbrevs: ["mark", "mrk", "mk", "mr"], chapters: 16 },
  { id: 42, name: "Luke", abbrevs: ["luke", "luk", "lk"], chapters: 24 },
  { id: 43, name: "John", abbrevs: ["john", "jhn", "jn"], chapters: 21 },
  { id: 44, name: "Acts", abbrevs: ["acts", "act", "ac"], chapters: 28 },
  { id: 45, name: "Romans", abbrevs: ["rom", "ro", "rm"], chapters: 16 },
  { id: 46, name: "1 Corinthians", abbrevs: ["1cor", "1co", "1corinthians", "icor"], chapters: 16 },
  { id: 47, name: "2 Corinthians", abbrevs: ["2cor", "2co", "2corinthians", "iicor"], chapters: 13 },
  { id: 48, name: "Galatians", abbrevs: ["gal", "ga"], chapters: 6 },
  { id: 49, name: "Ephesians", abbrevs: ["eph", "ep"], chapters: 6 },
  { id: 50, name: "Philippians", abbrevs: ["phil", "php", "pp"], chapters: 4 },
  { id: 51, name: "Colossians", abbrevs: ["col", "co"], chapters: 4 },
  { id: 52, name: "1 Thessalonians", abbrevs: ["1thess", "1th", "1thessalonians", "ithess"], chapters: 5 },
  { id: 53, name: "2 Thessalonians", abbrevs: ["2thess", "2th", "2thessalonians", "iithess"], chapters: 3 },
  { id: 54, name: "1 Timothy", abbrevs: ["1tim", "1ti", "1timothy", "itim"], chapters: 6 },
  { id: 55, name: "2 Timothy", abbrevs: ["2tim", "2ti", "2timothy", "iitim"], chapters: 4 },
  { id: 56, name: "Titus", abbrevs: ["titus", "tit", "ti"], chapters: 3 },
  { id: 57, name: "Philemon", abbrevs: ["phlm", "phm", "philemon"], chapters: 1 },
  { id: 58, name: "Hebrews", abbrevs: ["heb", "he"], chapters: 13 },
  { id: 59, name: "James", abbrevs: ["jas", "jm", "james"], chapters: 5 },
  { id: 60, name: "1 Peter", abbrevs: ["1pet", "1pe", "1pt", "1peter", "ipet"], chapters: 5 },
  { id: 61, name: "2 Peter", abbrevs: ["2pet", "2pe", "2pt", "2peter", "iipet"], chapters: 3 },
  { id: 62, name: "1 John", abbrevs: ["1john", "1jn", "1jo", "ijohn"], chapters: 5 },
  { id: 63, name: "2 John", abbrevs: ["2john", "2jn", "2jo", "iijohn"], chapters: 1 },
  { id: 64, name: "3 John", abbrevs: ["3john", "3jn", "3jo", "iiijohn"], chapters: 1 },
  { id: 65, name: "Jude", abbrevs: ["jude", "jud", "jd"], chapters: 1 },
  { id: 66, name: "Revelation", abbrevs: ["rev", "re", "revelation", "revelations", "apoc"], chapters: 22 },
];

/** Build a lookup map: lowercase key -> BookInfo */
const BOOK_LOOKUP = new Map<string, BookInfo>();

for (const book of BOOKS) {
  BOOK_LOOKUP.set(book.name.toLowerCase(), book);
  // Also without spaces: "1samuel" etc.
  BOOK_LOOKUP.set(book.name.toLowerCase().replace(/\s+/g, ""), book);
  for (const abbrev of book.abbrevs) {
    BOOK_LOOKUP.set(abbrev, book);
  }
}

export interface ParsedReference {
  bookId: number;
  bookName: string;
  chapter: number;
  verseStart?: number;
  verseEnd?: number;
}

/**
 * Normalize a book prefix string:
 * - "I " / "I" -> "1"
 * - "II " / "II" -> "2"
 * - "III " / "III" -> "3"
 * - "First " -> "1"
 * - "Second " -> "2"
 * - "Third " -> "3"
 */
function normalizePrefix(raw: string): string {
  return raw
    .replace(/^first\s+/i, "1 ")
    .replace(/^second\s+/i, "2 ")
    .replace(/^third\s+/i, "3 ")
    .replace(/^iii\s+/i, "3 ")
    .replace(/^ii\s+/i, "2 ")
    .replace(/^i\s+/i, "1 ");
}

/**
 * Parse a Bible reference string like:
 * - "John 3:16"
 * - "John 3:16-18"
 * - "1 John 3:16"
 * - "1John 3:16"
 * - "I John 3:16"
 * - "Gen 1:1-3"
 * - "Psalm 23" (whole chapter)
 * - "Romans 8:28"
 */
export function parseReference(ref: string): ParsedReference {
  const trimmed = ref.trim();
  const normalized = normalizePrefix(trimmed);

  // Pattern: (book name) (chapter):(verseStart)-(verseEnd)
  // Book name can start with a digit and contain spaces
  const match = normalized.match(
    /^(\d?\s*[a-zA-Z][a-zA-Z\s]*?)\s+(\d+)(?::(\d+)(?:\s*-\s*(\d+))?)?$/
  );

  if (!match) {
    throw new Error(
      `Could not parse reference: "${ref}". Expected format like "John 3:16" or "Gen 1:1-3"`
    );
  }

  const [, bookRaw, chapterStr, verseStartStr, verseEndStr] = match;
  const bookKey = bookRaw.trim().toLowerCase().replace(/\s+/g, "");
  const book = BOOK_LOOKUP.get(bookKey);

  if (!book) {
    // Try with space preserved for numbered books
    const bookKeySpaced = bookRaw.trim().toLowerCase();
    const bookAlt = BOOK_LOOKUP.get(bookKeySpaced);
    if (!bookAlt) {
      throw new Error(
        `Unknown book: "${bookRaw.trim()}". Use standard names or abbreviations.`
      );
    }
    return {
      bookId: bookAlt.id,
      bookName: bookAlt.name,
      chapter: parseInt(chapterStr, 10),
      verseStart: verseStartStr ? parseInt(verseStartStr, 10) : undefined,
      verseEnd: verseEndStr ? parseInt(verseEndStr, 10) : undefined,
    };
  }

  return {
    bookId: book.id,
    bookName: book.name,
    chapter: parseInt(chapterStr, 10),
    verseStart: verseStartStr ? parseInt(verseStartStr, 10) : undefined,
    verseEnd: verseEndStr ? parseInt(verseEndStr, 10) : undefined,
  };
}

/**
 * Look up a book by its bolls.life ID (1-66).
 */
export function getBookById(id: number): BookInfo | undefined {
  return BOOKS.find((b) => b.id === id);
}

/**
 * Look up a book by name or abbreviation.
 */
export function getBookByName(name: string): BookInfo | undefined {
  const key = name.trim().toLowerCase().replace(/\s+/g, "");
  return BOOK_LOOKUP.get(key);
}

/**
 * Format a reference for bible-api.com.
 * e.g., "john+3:16" or "1+john+3:16-18"
 */
export function formatForBibleApi(ref: ParsedReference): string {
  const bookPart = ref.bookName.toLowerCase().replace(/\s+/g, "+");
  let result = `${bookPart}+${ref.chapter}`;
  if (ref.verseStart !== undefined) {
    result += `:${ref.verseStart}`;
    if (ref.verseEnd !== undefined) {
      result += `-${ref.verseEnd}`;
    }
  }
  return result;
}

export { BOOKS, type BookInfo };
