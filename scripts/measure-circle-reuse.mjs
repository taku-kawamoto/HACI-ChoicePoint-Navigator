import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, posix, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const defaultManifest = 'docs/circle-model/reuse-manifest.json';
const defaultReportDir = 'docs/circle-model/reports';
const minimum = 8;
const algorithm = 'left-to-right-longest-unclaimed-block-v1';
const sourceOrder = ['main-v05', 'prototype-v07'];
const isCode = path => /\.(?:[cm]?js|ts)x?$/u.test(path) && !path.endsWith('.d.ts');
const sha256 = value => createHash('sha256').update(value).digest('hex');
const shaPattern = /^[a-f0-9]{40}$/u;

function git(...args) {
  return execFileSync('git', ['-C', root, ...args], { maxBuffer: 16 * 1024 * 1024 });
}

function commit(ref) {
  if (!shaPattern.test(ref)) throw new Error('Pass a complete application commit SHA.');
  return git('rev-parse', '--verify', ref + '^{commit}').toString().trim();
}

function readAt(ref, path) {
  return git('show', ref + ':' + path);
}

function parse(path, input) {
  const file = ts.createSourceFile(path, String(input), ts.ScriptTarget.Latest, true);
  const problem = file.parseDiagnostics[0];
  if (problem) throw new Error(path + ': ' + ts.flattenDiagnosticMessageText(problem.messageText, '\n'));
  return file;
}

export function tokenize(path, input) {
  const file = parse(path, input);
  const tokens = [];
  function visit(node) {
    if (ts.isJSDoc(node) || node.kind === ts.SyntaxKind.EndOfFileToken) return;
    if (ts.isToken(node)) {
      const jsx = node.kind === ts.SyntaxKind.JsxText || node.kind === ts.SyntaxKind.JsxTextAllWhiteSpaces;
      tokens.push(JSON.stringify([node.kind, file.text.slice(jsx ? node.pos : node.getStart(file), node.end)]));
      return;
    }
    for (const child of node.getChildren(file)) visit(child);
  }
  visit(file);
  return tokens;
}

function moduleReferences(file) {
  const references = new Set();
  function add(node) {
    if (node && ts.isStringLiteralLike(node) && node.text.startsWith('.')) references.add(node.text);
  }
  function visit(node) {
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause;
      const bindings = clause?.namedBindings;
      const onlyTypeSpecifiers = bindings && ts.isNamedImports(bindings) &&
        bindings.elements.length > 0 && bindings.elements.every(item => item.isTypeOnly);
      if (!clause?.isTypeOnly && (clause?.name || !onlyTypeSpecifiers)) add(node.moduleSpecifier);
    } else if (ts.isExportDeclaration(node)) {
      const clause = node.exportClause;
      const onlyTypeSpecifiers = clause && ts.isNamedExports(clause) &&
        clause.elements.length > 0 && clause.elements.every(item => item.isTypeOnly);
      if (!node.isTypeOnly && !onlyTypeSpecifiers) add(node.moduleSpecifier);
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      if (!node.arguments[0] || !ts.isStringLiteralLike(node.arguments[0])) {
        throw new Error(file.fileName + ': computed import requires separate connection evidence.');
      }
      add(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return references;
}

function connectedCode(ref, entry, excluded) {
  if (!entry) throw new Error('The Circle entrypoint has not been recorded.');
  const paths = new Set(git('ls-tree', '-rz', '--name-only', ref).toString().split('\0'));
  const seen = new Set();
  const connected = [];
  const extensions = ['.tsx', '.ts', '.jsx', '.js', '.mjs', '.cts', '.d.ts'];
  function walk(path) {
    if (!paths.has(path)) throw new Error('Source path absent from application commit: ' + path);
    if (seen.has(path)) return;
    seen.add(path);
    if (!isCode(path)) return;
    if (!excluded.has(path)) connected.push(path);
    const file = parse(path, readAt(ref, path));
    for (const specifier of moduleReferences(file)) {
      const stem = posix.normalize(posix.join(posix.dirname(path), specifier.split('?')[0]));
      const candidates = [stem, ...extensions.map(ext => stem + ext),
        ...extensions.map(ext => stem.replace(/\.jsx?$/u, '') + ext),
        ...extensions.map(ext => stem + '/index' + ext)];
      const dependency = candidates.find(candidate => paths.has(candidate));
      if (!dependency) throw new Error(path + ': cannot resolve dependency ' + specifier);
      walk(dependency);
    }
  }
  walk(entry);
  return connected.sort();
}

function blockKey(tokens, start) {
  return JSON.stringify(tokens.slice(start, start + minimum));
}

function findPositions(tokens) {
  const index = new Map();
  for (let start = 0; start <= tokens.length - minimum; start++) {
    const key = blockKey(tokens, start);
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(start);
  }
  return index;
}

// Visit target positions left to right and choose the longest available block.
// The smallest source offset wins ties. Canonical identity checks prevent
// both reused targets and repeated origins from contributing another token.
function matchBlocks(target, source, canUseTarget, canUseSource, assign) {
  for (let i = 0; i <= target.length - minimum;) {
    if (!canUseTarget(i)) {
      i++;
      continue;
    }
    let bestLength = 0;
    let bestStart = 0;
    for (const start of source.index.get(blockKey(target, i)) ?? []) {
      const lengthLimit = Math.min(target.length - i, source.tokens.length - start);
      if (lengthLimit <= bestLength) continue;
      let length = 0;
      const pending = new Set();
      while (length < lengthLimit && target[i + length] === source.tokens[start + length] &&
        canUseTarget(i + length) && canUseSource(start + length, pending)) length++;
      if (length > bestLength) {
        bestLength = length;
        bestStart = start;
      }
    }
    if (bestLength < minimum) {
      i++;
      continue;
    }
    for (let offset = 0; offset < bestLength; offset++) assign(i + offset, bestStart + offset);
    i += bestLength;
  }
}

export function measureTokenMatches(targets, sources) {
  const indexById = new Map(sources.map(source => [
    source.id + ':' + source.path,
    { ...source, index: findPositions(source.tokens), aliases: new Map() },
  ]));
  const forSource = id => [...indexById.values()].filter(source => source.id === id)
    .sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  // Canonicalize overlap across the expressly mapped baseline files. Even
  // multiple copies in the prototype fall back to one main origin position.
  for (const prototype of forSource('prototype-v07')) {
    for (const main of forSource('main-v05')) {
      matchBlocks(prototype.tokens, main, offset => !prototype.aliases.has(offset), () => true,
        (target, origin) => prototype.aliases.set(target, main.id + ':' + main.path + ':' + origin));
    }
  }

  const result = targets.slice().sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0)
    .map(file => ({ ...file, assigned: new Map() }));
  const used = new Set();
  for (const id of sourceOrder) {
    for (const target of result) {
      const refs = (target.mappings[id] ?? []).slice().sort();
      for (const path of refs) {
        const source = indexById.get(id + ':' + path);
        if (!source) throw new Error('Unverified mapping source: ' + id + ':' + path);
        const origin = offset => source.aliases.get(offset) ?? id + ':' + path + ':' + offset;
        matchBlocks(target.tokens, source, offset => !target.assigned.has(offset), (offset, pending) => {
          const key = origin(offset);
          if (used.has(key) || pending.has(key)) return false;
          pending.add(key);
          return true;
        }, (offset, from) => {
          const key = origin(from);
          used.add(key);
          target.assigned.set(offset, key.startsWith('main-v05:') ? 'main-v05' : 'prototype-v07');
        });
      }
    }
  }

  return result.map(({ tokens, assigned, path }) => {
    const main = [...assigned.values()].filter(id => id === 'main-v05').length;
    const prototype = assigned.size - main;
    return { path, total: tokens.length, main, prototype, unmatched: tokens.length - assigned.size };
  });
}

function loadSources(manifest, targetCommit) {
  const main = manifest.sources.find(item => item.id === 'main-v05');
  const prototype = manifest.sources.find(item => item.id === 'prototype-v07');
  const hashes = { 'main-v05': [], 'prototype-v07': [], snapshot_manifest_sha256: null };
  const sources = [];
  const refs = id => [...new Set(manifest.file_mappings.flatMap(file => file.baselines[id] ?? []))].sort();
  const expectedMain = '623156bcb96af3904f5bf6c8e54f79c2bc72ff4b';
  const expectedPrototype = '8c9c7aa76190ac9efb19ca6f81eeddf0151a7365';
  const expectedSnapshot = '73e3c1ad44233ff1a9d1d9a8a27e85c73fc70dd2';
  if (main?.commit !== expectedMain || prototype?.source_commit !== expectedPrototype ||
    prototype.snapshot_commit !== expectedSnapshot) throw new Error('Historical baseline pins differ from the Alter handoff.');
  for (const path of refs(main.id)) {
    const bytes = readAt(commit(main.commit), path);
    hashes[main.id].push({ path, sha256: sha256(bytes), bytes: bytes.length });
    sources.push({ id: main.id, path, tokens: tokenize(path, bytes) });
  }

  const spec = readAt(commit(prototype.snapshot_commit), prototype.snapshot_manifest);
  if (!spec.equals(readAt(targetCommit, prototype.snapshot_manifest))) throw new Error('The prototype snapshot manifest was modified.');
  hashes.snapshot_manifest_sha256 = sha256(spec);
  const catalog = JSON.parse(spec);
  if (catalog.source_id !== prototype.id || catalog.source_commit !== prototype.source_commit) throw new Error('Prototype identity mismatch.');
  const mapped = new Set(refs(prototype.id));
  for (const entry of catalog.files) {
    const bytes = readAt(targetCommit, entry.path);
    if (entry.path !== prototype.snapshot_root + '/' + entry.source_path ||
      entry.bytes !== bytes.length || entry.sha256 !== sha256(bytes)) throw new Error('Prototype snapshot hash mismatch at ' + entry.path);
    hashes[prototype.id].push({ ...entry });
    if (mapped.delete(entry.source_path)) {
      if (!isCode(entry.source_path) || /(?:^|\/)case-catalog\.js$/u.test(entry.source_path)) {
        throw new Error('Prototype non-runtime data in token mappings: ' + entry.source_path);
      }
      sources.push({ id: prototype.id, path: entry.source_path, tokens: tokenize(entry.source_path, bytes) });
    }
  }
  if (mapped.size) throw new Error('Prototype mappings missing from snapshot: ' + [...mapped].join(', '));
  return { hashes, sources };
}

function validateScope(manifest, applicationCommit) {
  if (!manifest.scope_complete) throw new Error('The connected acceptance scope has not been verified.');
  if (manifest.application_target_commit !== applicationCommit) throw new Error('Manifest is pinned to a different application commit.');
  if (manifest.tokenizer.baseline_version !== ts.version || manifest.matching.minimum_contiguous_block_tokens !== minimum ||
    manifest.matching.algorithm !== algorithm || String(manifest.matching.source_precedence) !== String(sourceOrder) ||
    !manifest.matching.deduplicate_target_positions || !manifest.matching.deduplicate_origin_positions ||
    !manifest.matching.canonicalize_shared_origin_main_first) {
    throw new Error('Parser or matching configuration differs from the recorded baseline.');
  }
  const exclusions = new Map((manifest.excluded_files ?? []).map(file => [file.path, file.reason]));
  const measured = new Set();
  for (const file of manifest.file_mappings) {
    if (measured.has(file.target_path) || exclusions.has(file.target_path) || !isCode(file.target_path) ||
      !file.target_path.startsWith('src/') || !file.connection || file.status !== 'verified' ||
      !file.acceptance_ids?.length || !file.evidence?.length || !file.reason ||
      !['unchanged', 'adapted', 'new'].includes(file.disposition) ||
      !file.baselines || Object.keys(file.baselines).some(id => !sourceOrder.includes(id)) ||
      Object.values(file.baselines).flat().some(path => !isCode(path))) {
      throw new Error('Incomplete or excluded measurement entry: ' + file.target_path);
    }
    measured.add(file.target_path);
  }
  const connected = new Set(connectedCode(applicationCommit, manifest.circle_entrypoint, exclusions));
  const missing = [...connected].filter(path => !measured.has(path));
  const detached = [...measured].filter(path => !connected.has(path));
  if (missing.length || detached.length) {
    throw new Error('Connected scope mismatch. Missing: ' + missing.join(', ') + '. Detached: ' + detached.join(', '));
  }
}

export function buildReport(manifest, targetRef, inputs) {
  const report = {
    schema_version: '1.0',
    status: 'not_measured',
    milestone: manifest.milestone ?? null,
    metric: manifest.metric_label_ja,
    scope_version: manifest.scope_version ?? null,
    scope_change: manifest.scope_change ?? null,
    application_target_commit: targetRef,
    application_tree: null,
    circle_entrypoint: manifest.circle_entrypoint,
    sources: manifest.sources,
    baseline_hashes: null,
    matching: {
      algorithm,
      minimum_contiguous_block_tokens: minimum,
      source_order: sourceOrder,
      target_and_baseline_paths: 'lexicographic',
      canonicalization: 'Same eight-or-more continuous tokens across the mapped main/prototype baseline paths. Main origin is canonical.',
    },
    scope_complete: false,
    scoped_files: null,
    total_target_tokens: null,
    matched_main_tokens: null,
    matched_prototype_tokens: null,
    unmatched_tokens: null,
    retained_source_percentage: null,
    module_counts: { unchanged: null, adapted: null, new: null, unused: null },
    evidence: manifest.acceptance_evidence,
    excluded_categories: manifest.exclusions,
    excluded_files: manifest.excluded_files ?? [],
    non_code_reuse: manifest.non_code_reuse ?? [],
    command: inputs.command,
    tool_versions: { node: process.version, typescript: ts.version },
    measurement_script_sha256: sha256(readFileSync(new URL(import.meta.url))),
    manifest_sha256: sha256(inputs.manifestBytes),
    reason: null,
    limitations: [
      '固定基準とのコード由来保持の代理指標。実行カバレッジ、機能完成率、工数削減率、AI寄与率を評価しない。',
      '接続単位はファイル全体。ファイル内の全行・全分岐の実行を保証しない。',
      '同じ意味でも型付け・責務移動・文言変更で一致が失われる。未一致は新規発明を示さない。',
      '対象と対応づけた基準ファイルだけを検索する。8トークン未満や重複するコピーは分子に算入しない。',
      'この貪欲法は決定的な連続一致を数える。全体で最大となる一致や由来の因果的証明は求めない。',
    ],
  };
  try {
    const applicationCommit = commit(targetRef);
    validateScope(manifest, applicationCommit);
    if (!manifest.file_mappings.length) throw new Error('There are no verified application files in scope.');
    const { hashes, sources } = loadSources(manifest, applicationCommit);
    const targets = manifest.file_mappings.map(file => {
      const bytes = readAt(applicationCommit, file.target_path);
      return {
        path: file.target_path, sha256: sha256(bytes), tokens: tokenize(file.target_path, bytes), mappings: file.baselines,
      };
    });
    const counts = measureTokenMatches(targets, sources);
    const files = counts.map(row => ({
      ...manifest.file_mappings.find(file => file.target_path === row.path),
      sha256: targets.find(file => file.path === row.path).sha256,
      counts: { total: row.total, main: row.main, prototype: row.prototype, unmatched: row.unmatched },
    }));
    const total = counts.reduce((sum, file) => sum + file.total, 0);
    if (total === 0) throw new Error('No parser tokens in the verified scope.');
    const main = counts.reduce((sum, file) => sum + file.main, 0);
    const prototype = counts.reduce((sum, file) => sum + file.prototype, 0);
    return {
      ...report, baseline_hashes: hashes, application_tree: git('rev-parse', applicationCommit + '^{tree}').toString().trim(),
      status: 'measured', scope_complete: true, scoped_files: files,
      total_target_tokens: total, matched_main_tokens: main, matched_prototype_tokens: prototype,
      unmatched_tokens: total - main - prototype, retained_source_percentage: 100 * (main + prototype) / total,
      module_counts: {
        unchanged: files.filter(file => file.disposition === 'unchanged').length,
        adapted: files.filter(file => file.disposition === 'adapted').length,
        new: files.filter(file => file.disposition === 'new').length,
        unused: manifest.unused_module_count,
      },
    };
  } catch (error) {
    return { ...report, reason: error.message };
  }
}

const escapeCell = value => String(value).replaceAll('|', '\\|').replaceAll('\n', ' ');
const code = value => '`' + value + '`';
const valueOrNA = value => value ?? 'N/A';

export function asMarkdown(report) {
  const result = report.scope_complete
    ? '**' + report.retained_source_percentage.toFixed(2) + '%**（' +
      (report.matched_main_tokens + report.matched_prototype_tokens) + ' / ' + report.total_target_tokens + ' トークン）'
    : '**N/A**。' + report.reason;
  const lines = [
    '# Circle Model v0.8 再利用計測',
    '',
    report.metric + 'は' + result + '。',
    '',
    '- 対象アプリcommit ' + code(valueOrNA(report.application_target_commit)),
    '- 対象アプリのGit tree ' + code(valueOrNA(report.application_tree)),
    '- 測定範囲の版 ' + code(valueOrNA(report.scope_version)) +
      '（' + valueOrNA(report.scoped_files?.length) + 'ファイル）',
    '- main由来 ' + valueOrNA(report.matched_main_tokens) + '、試作由来 ' + valueOrNA(report.matched_prototype_tokens) +
      '、未一致 ' + valueOrNA(report.unmatched_tokens),
    '- 実行コードの分類。直接使用 ' + valueOrNA(report.module_counts.unchanged) + '、改修使用 ' +
      valueOrNA(report.module_counts.adapted) + '、新規 ' + valueOrNA(report.module_counts.new) +
      '、対応表で不使用 ' + valueOrNA(report.module_counts.unused),
    '- Node ' + code(report.tool_versions.node) + '、TypeScript ' + code(report.tool_versions.typescript),
    '- 算定方式 ' + code(report.matching.algorithm) + '。連続8トークン以上、main優先、同じ基準位置と対象位置は各1回。',
    '- 計測器 SHA-256 ' + code(report.measurement_script_sha256),
    '- 計測設定 SHA-256 ' + code(report.manifest_sha256),
    '',
    ...(report.scope_change ? [
      '## 測定範囲の変更',
      '',
      '- 以前の範囲 ' + code(valueOrNA(report.scope_change.previous_scope_version)) +
        '（' + valueOrNA(report.scope_change.previous_file_count) + 'ファイル）',
      '- 以前の報告commit ' + code(valueOrNA(report.scope_change.previous_report_commit)),
      '- 以前の対象アプリcommit ' + code(valueOrNA(report.scope_change.previous_application_target_commit)),
      '- 今回対象に含めたファイル ' + (report.scope_change.added_paths ?? []).map(code).join(', '),
      '',
      valueOrNA(report.scope_change.reason),
      '',
      valueOrNA(report.scope_change.comparison_note),
      '',
    ] : []),
    '## 基準と再計算',
    '',
    ...report.sources.map(source => '- ' + code(source.id) + ' ' + code(source.commit ?? source.source_commit)),
    '',
    '```sh',
    report.command,
    '```',
    '',
    '各試作ファイルの照合済みSHA-256、対象ファイルのSHA-256、判定内訳は[JSON版](reuse-report.json)に記録しています。' +
      '接続先・改修理由・確認経路は[対応表](../reuse-inventory.csv)で確認できます。',
    '',
    '## 対象ファイル',
    '',
    '| ファイル | 区分 | 対象 | main | 試作 | 受入条件 | 役割・改修理由 |',
    '| --- | --- | ---: | ---: | ---: | --- | --- |',
    ...(report.scoped_files ?? []).map(file => [
      code(file.target_path), file.disposition, file.counts.total, file.counts.main, file.counts.prototype,
      file.acceptance_ids.join(', '), file.reason,
    ].map(escapeCell).join(' | ')).map(row => '| ' + row + ' |'),
    '',
    '## 別集計と除外',
    '',
    ...report.non_code_reuse.map(item => '- ' + item),
    ...report.excluded_files.map(item => '- ' + code(item.path) + ' ' + item.reason),
    '',
    '## 計測の限界',
    '',
    ...report.limitations.map(item => '- ' + item),
    '',
  ];
  return lines.join('\n');
}

function run(argv) {
  const allowed = new Set(['--manifest', '--target', '--reports-dir']);
  const options = new Map();
  for (let i = 0; i < argv.length; i += 2) {
    if (!allowed.has(argv[i]) || !argv[i + 1] || argv[i + 1].startsWith('--') || options.has(argv[i])) {
      throw new Error('Usage: node scripts/measure-circle-reuse.mjs --manifest <path> --target <application SHA> [--reports-dir <directory>]');
    }
    options.set(argv[i], argv[i + 1]);
  }
  const manifestPath = resolve(root, options.get('--manifest') ?? defaultManifest);
  const directory = resolve(root, options.get('--reports-dir') ?? defaultReportDir);
  const manifestBytes = readFileSync(manifestPath);
  const manifest = JSON.parse(manifestBytes);
  const targetRef = options.get('--target') ?? manifest.application_target_commit;
  const manifestArg = relative(root, manifestPath).replaceAll("'", "'\\''");
  const command = 'node scripts/measure-circle-reuse.mjs --manifest \'' + manifestArg +
    '\' --target ' + (targetRef && shaPattern.test(targetRef) ? targetRef : '<application SHA>');
  const report = buildReport(manifest, targetRef, { manifestBytes, command });
  mkdirSync(directory, { recursive: true });
  writeFileSync(resolve(directory, 'reuse-report.json'), JSON.stringify(report, null, 2) + '\n');
  writeFileSync(resolve(directory, 'reuse-report.md'), asMarkdown(report));
  if (report.status !== 'measured') {
    console.error('N/A: ' + report.reason);
    process.exitCode = 1;
  } else {
    console.log((report.matched_main_tokens + report.matched_prototype_tokens) + ' / ' +
      report.total_target_tokens + ' = ' + report.retained_source_percentage.toFixed(2) + '%');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) run(process.argv.slice(2));
