import { describe, expect, it } from 'vitest';
import { frames } from '../../src/enterprise/guide';
import { manualGuidance } from '../../src/enterprise/manualGuidance';
import { demoPrompt, screenPrompt } from '../../src/enterprise/readingPrompts';
import { introduction } from '../../src/enterprise/intro';
import { tourReading } from '../../src/enterprise/tourReading';

describe('reading prompts follow every permitted screen and narrated scene', () => {
  for (const [index, lang] of (['ja', 'en'] as const).entries()) {
    it('covers the manual screens and example sequences in ' + lang, () => {
      for (const page of Object.keys(manualGuidance)) {
        const {watch, think} = screenPrompt(page, 'W');
        expect(watch[index].trim()).toBeTruthy();
        expect(think[index].trim()).toBeTruthy();
      }
      expect(screenPrompt('context','O')).not.toEqual(screenPrompt('context','W'));
      expect(tourReading).toHaveLength(introduction(lang).length);
      for (const entry of [...tourReading, ...frames.map(([stage]) => demoPrompt(stage))]) {
        for (const text of [entry.watch, entry.think, entry.action]) expect(text[index].trim()).toBeTruthy();
      }
    });
  }
});
