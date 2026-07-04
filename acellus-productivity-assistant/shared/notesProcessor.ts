import type { NoteGenerationResult } from './types';

const STOPWORDS = new Set(
  `a about above after again against all am an and any are aren't as at be because been before
   being below between both but by can't cannot could couldn't did didn't do does doesn't doing
   don't down during each few for from further had hadn't has hasn't have haven't having he he'd
   he'll he's her here here's hers herself him himself his how how's i i'd i'll i'm i've if in into
   is isn't it it's its itself let's me more most mustn't my myself no nor not of off on once only
   or other ought our ours ourselves out over own same shan't she she'd she'll she's should
   shouldn't so some such than that that's the their theirs them themselves then there there's
   these they they'd they'll they're they've this those through to too under until up very was
   wasn't we we'd we'll we're we've were weren't what what's when when's where where's which while
   who who's whom why why's with won't would wouldn't you you'd you'll you're you've your yours
   yourself yourselves this these`
    .split(/\s+/)
    .filter(Boolean),
);

function splitIntoSentences(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);
}

function tokenize(sentence: string): string[] {
  return (sentence.toLowerCase().match(/[a-z0-9']+/g) ?? []).filter(
    (word) => word.length > 2 && !STOPWORDS.has(word),
  );
}

function buildWordFrequencies(sentences: string[]): Map<string, number> {
  const freq = new Map<string, number>();
  for (const sentence of sentences) {
    for (const word of tokenize(sentence)) {
      freq.set(word, (freq.get(word) ?? 0) + 1);
    }
  }
  return freq;
}

/** Extractive summary: score each sentence by the frequency of its significant words. */
export function extractSummary(text: string, maxSentences = 3): string[] {
  const sentences = splitIntoSentences(text);
  if (sentences.length <= maxSentences) return sentences;

  const freq = buildWordFrequencies(sentences);
  const scored = sentences.map((sentence, index) => {
    const words = tokenize(sentence);
    const score = words.reduce((sum, word) => sum + (freq.get(word) ?? 0), 0) / (words.length || 1);
    return { sentence, index, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.index - b.index)
    .map((s) => s.sentence);
}

const DEFINITION_PATTERNS = [
  /^(.{2,60}?)\s+is defined as\s+(.+)$/i,
  /^(.{2,60}?)\s+refers to\s+(.+)$/i,
  /^(.{2,60}?)\s+means\s+(.+)$/i,
];

interface DefinitionPair {
  term: string;
  definition: string;
}

function extractDefinitionPairs(text: string): DefinitionPair[] {
  const pairs: DefinitionPair[] = [];
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    // "Term: Definition" or "Term - Definition" style lines (common in review sheets).
    const colonMatch = line.match(/^([^:–-]{2,50})[:–-]\s+(.{3,})$/);
    if (colonMatch) {
      pairs.push({ term: colonMatch[1].trim(), definition: colonMatch[2].trim() });
      continue;
    }
    for (const pattern of DEFINITION_PATTERNS) {
      const match = line.match(pattern);
      if (match) {
        pairs.push({ term: match[1].trim(), definition: match[2].trim() });
        break;
      }
    }
  }

  return pairs;
}

function extractQaPairs(text: string): { question: string; answer: string }[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const pairs: { question: string; answer: string }[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const qMatch = lines[i].match(/^Q(?:uestion)?[:.]?\s+(.+)$/i);
    if (!qMatch) continue;
    const nextLine = lines[i + 1] ?? '';
    const aMatch = nextLine.match(/^A(?:nswer)?[:.]?\s+(.+)$/i);
    if (aMatch) {
      pairs.push({ question: qMatch[1].trim(), answer: aMatch[1].trim() });
      i += 1;
    }
  }

  return pairs;
}

export function extractKeyTerms(text: string, max = 8): { term: string; context: string }[] {
  const sentences = splitIntoSentences(text);
  const freq = buildWordFrequencies(sentences);
  const definitionTerms = new Set(
    extractDefinitionPairs(text).map((pair) => pair.term.toLowerCase()),
  );

  const candidates = [...freq.entries()]
    .filter(([word, count]) => count >= 2 || definitionTerms.has(word))
    .sort((a, b) => b[1] - a[1])
    .slice(0, max);

  return candidates.map(([word]) => {
    const context = sentences.find((s) => s.toLowerCase().includes(word)) ?? '';
    return { term: word, context };
  });
}

export function generateNoteMaterials(content: string, maxFlashcards = 12): NoteGenerationResult {
  const trimmed = content.trim();
  if (!trimmed) {
    return { summary: [], keyTerms: [], flashcards: [] };
  }

  const flashcards: { front: string; back: string }[] = [];

  for (const { question, answer } of extractQaPairs(trimmed)) {
    flashcards.push({ front: question, back: answer });
  }

  for (const { term, definition } of extractDefinitionPairs(trimmed)) {
    if (flashcards.length >= maxFlashcards) break;
    flashcards.push({ front: `What is ${term}?`, back: definition });
  }

  const keyTerms = extractKeyTerms(trimmed, maxFlashcards);
  if (flashcards.length === 0) {
    for (const { term, context } of keyTerms) {
      if (flashcards.length >= maxFlashcards) break;
      if (!context) continue;
      const pattern = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      const cloze = context.replace(pattern, '____');
      if (cloze === context) continue;
      flashcards.push({ front: cloze, back: term });
    }
  }

  return {
    summary: extractSummary(trimmed, 3),
    keyTerms,
    flashcards: flashcards.slice(0, maxFlashcards),
  };
}
