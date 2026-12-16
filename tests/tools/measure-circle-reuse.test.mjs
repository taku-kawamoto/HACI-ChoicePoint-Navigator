import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { asMarkdown, buildReport, measureTokenMatches, tokenize } from '../../scripts/measure-circle-reuse.mjs';

const main = (path, tokens) => ({ id: 'main-v05', path, tokens });
const prototype = (path, tokens) => ({ id: 'prototype-v07', path, tokens });
const target = (path, tokens, mainFiles = [], prototypeFiles = []) => ({
  path, tokens, mappings: { 'main-v05': mainFiles, 'prototype-v07': prototypeFiles },
});
const block = (prefix, length) => Array.from({ length }, (_, index) => prefix + index);

describe('CM-18 parser-aware reuse measure', () => {
  it('ignores code trivia while retaining lexical role and exact JSX, regex and template text', () => {
    const a = 'export const out = <p>  hello {/foo\\//g.test(String(4 / 2)) ? ' +
      '\x60value \x24{left}\x60 : "No"}</p>';
    const b = '/** Header */\n' + a.replace('const out =', 'const\tout = /* body */');
    const tokens = tokenize('example.tsx', a);
    expect(tokens).toEqual(tokenize('example.tsx', b));
    const texts = tokens.map(token => JSON.parse(token)[1]);
    expect(texts).toContain('  hello ');
    expect(texts).toContain('/foo\\//g');
    expect(texts).toContain('/');
    expect(texts).toContain('\x60value \x24{');
    expect(texts).toContain('}\x60');
    expect(tokens).not.toEqual(tokenize('example.tsx', a.replace('  hello ', 'hello ')));
    expect(tokens).not.toEqual(tokenize('example.tsx', a.replace('"No"', "'No'")));
  });

  it('does not count a block shorter than eight tokens', () => {
    const short = block('shared', 7);
    const result = measureTokenMatches([target('new.ts', short, ['old.ts'])], [main('old.ts', short)]);
    expect(result).toEqual([{ path: 'new.ts', total: 7, main: 0, prototype: 0, unmatched: 7 }]);
  });

  it('counts baseline and target positions at most once and uses lexical path order', () => {
    const shared = block('shared', 8);
    const targets = [
      target('b.ts', shared, ['base.ts']),
      target('a.ts', [...shared, ...shared], ['base.ts', 'base.ts']),
    ];
    const sources = [main('base.ts', shared)];
    const expected = [
      { path: 'a.ts', total: 16, main: 8, prototype: 0, unmatched: 8 },
      { path: 'b.ts', total: 8, main: 0, prototype: 0, unmatched: 8 },
    ];
    expect(measureTokenMatches(targets, sources)).toEqual(expected);
    expect(measureTokenMatches(targets.slice().reverse(), sources)).toEqual(expected);
  });

  it('canonicalizes reused copies shared across the listed main and prototype origins', () => {
    const shared = block('shared', 8);
    const unique = block('prototype', 8);
    const copied = [...shared, 'separator', ...shared, ...unique];
    const sources = [prototype('engine.js', copied), main('base.ts', shared)];
    const targets = [
      target('one.ts', shared, ['base.ts']),
      target('two.ts', copied, [], ['engine.js']),
    ];
    expect(measureTokenMatches(targets, sources)).toEqual([
      { path: 'one.ts', total: 8, main: 8, prototype: 0, unmatched: 0 },
      { path: 'two.ts', total: 25, main: 0, prototype: 8, unmatched: 17 },
    ]);
    // When the prototype copy is the only match in the product, it is still
    // credited to its canonical main origin.
    const alternate = [target('only.ts', copied, ['base.ts'], ['engine.js'])];
    expect(measureTokenMatches(alternate, sources)).toEqual([
      { path: 'only.ts', total: 25, main: 8, prototype: 8, unmatched: 9 },
    ]);
  });

  it('records N/A when a supposed measured target is excluded', () => {
    const manifestBytes = readFileSync(new URL('../../docs/circle-model/reuse-manifest.json', import.meta.url));
    const manifest = JSON.parse(manifestBytes.toString());
    const sha = execFileSync('git', ['rev-parse', 'HEAD']).toString().trim();
    const targetPath = 'src/demo/galleryData.json';
    const report = buildReport({
      ...manifest,
      application_target_commit: sha,
      circle_entrypoint: 'src/main.tsx',
      scope_complete: true,
      matching: { ...manifest.matching, algorithm: 'left-to-right-longest-unclaimed-block-v1' },
      file_mappings: [{ target_path: targetPath }],
    }, sha, { manifestBytes, command: 'test' });
    expect(report).toMatchObject({
      status: 'not_measured', total_target_tokens: null, retained_source_percentage: null,
      reason: 'Incomplete or excluded measurement entry: ' + targetPath,
    });
  });

  it('preserves scope changes and comparison limits in both report formats before measurement', () => {
    const manifestBytes = readFileSync(new URL('../../docs/circle-model/reuse-manifest.json', import.meta.url));
    const manifest = JSON.parse(manifestBytes.toString());
    const sha = execFileSync('git', ['rev-parse', 'HEAD']).toString().trim();
    const report = buildReport({
      ...manifest,
      application_target_commit: sha,
      scope_complete: false,
    }, sha, { manifestBytes, command: 'test' });
    const json = JSON.parse(JSON.stringify(report));
    expect(json).toMatchObject({
      status: 'not_measured', retained_source_percentage: null,
      reason: 'The connected acceptance scope has not been verified.',
      scope_version: '1.1',
      scope_change: manifest.scope_change,
    });
    const markdown = asMarkdown(report);
    expect(markdown).toContain('測定範囲の版 `1.1`');
    expect(markdown).toContain('以前の範囲 `1.0`（12ファイル）');
    expect(markdown).toContain(manifest.scope_change.previous_report_commit);
    expect(markdown).toContain(manifest.scope_change.previous_application_target_commit);
    for (const path of manifest.scope_change.added_paths) expect(markdown).toContain('`' + path + '`');
    expect(markdown).toContain(manifest.scope_change.reason);
    expect(markdown).toContain(manifest.scope_change.comparison_note);
  });
});
