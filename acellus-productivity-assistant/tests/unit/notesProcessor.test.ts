import { describe, expect, it } from 'vitest';
import { extractSummary, generateNoteMaterials } from '@shared/notesProcessor';

describe('generateNoteMaterials', () => {
  it('returns empty results for blank content', () => {
    const result = generateNoteMaterials('   ');
    expect(result.summary).toEqual([]);
    expect(result.keyTerms).toEqual([]);
    expect(result.flashcards).toEqual([]);
  });

  it('builds flashcards from Q/A pairs', () => {
    const content =
      'Q: What is photosynthesis?\nA: The process plants use to convert light into energy.';
    const result = generateNoteMaterials(content);
    expect(result.flashcards).toContainEqual({
      front: 'What is photosynthesis?',
      back: 'The process plants use to convert light into energy.',
    });
  });

  it('builds flashcards from term: definition lines', () => {
    const content = 'Mitochondria: The powerhouse of the cell.';
    const result = generateNoteMaterials(content);
    expect(result.flashcards[0]).toEqual({
      front: 'What is Mitochondria?',
      back: 'The powerhouse of the cell.',
    });
  });

  it('never fabricates content beyond what appears in the source text', () => {
    const content = 'Term: Definition text here.';
    const result = generateNoteMaterials(content);
    for (const card of result.flashcards) {
      expect(content).toContain(card.back);
    }
  });
});

describe('extractSummary', () => {
  it('returns all sentences when under the max', () => {
    const text = 'First sentence here. Second sentence here.';
    expect(extractSummary(text, 5)).toHaveLength(2);
  });

  it('picks the most representative sentences when over the max', () => {
    const text = [
      'Photosynthesis converts light energy into chemical energy.',
      'Plants use photosynthesis to grow and produce oxygen.',
      'The cat sat on an unrelated mat one day.',
      'Photosynthesis occurs mainly in the leaves of green plants.',
    ].join(' ');
    const summary = extractSummary(text, 2);
    expect(summary).toHaveLength(2);
    expect(summary.some((s) => s.includes('Photosynthesis') || s.includes('photosynthesis'))).toBe(
      true,
    );
  });
});
