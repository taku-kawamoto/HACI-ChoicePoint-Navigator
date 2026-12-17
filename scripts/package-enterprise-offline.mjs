// Repackage a previously built Vite artifact. This tool never builds application sources.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { init, parse } from 'es-module-lexer';

const [input, output, fullWeb = 'https://taku-kawamoto.github.io/HACI-ChoicePoint-Navigator/'] = process.argv.slice(2);
if (!input || !output) throw new Error('Usage: node scripts/package-enterprise-offline.mjs <dist> <output.html> [full-web-url]');
assert.equal(new URL(fullWeb).protocol, 'https:');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const inputs = {};
async function read(relative) {
  const bytes = await fs.readFile(path.join(input, relative));
  inputs[relative] = { bytes: bytes.length, sha256: hash(bytes) };
  return bytes.toString('utf8');
}
const sourceFile = 'source.json';
let source = null;
try { source = JSON.parse(await read(sourceFile)); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
if (process.env.HACI_EXPECTED_COMMIT) {
  assert.equal(source?.commit, process.env.HACI_EXPECTED_COMMIT, 'input must be the requested CI artifact');
  assert.equal(source.repository, 'taku-kawamoto/HACI-ChoicePoint-Navigator');
  assert.equal(source.enterprise_version, '2.3');
  assert.ok(source.workflow_run, 'missing CI workflow run');
}

const original = await read('index.html');
const entry = original.match(/<script\b[^>]*\bsrc="\.\/assets\/([^"]+\.js)"[^>]*><\/script>/)?.[1];
const baseStyles = Array.from(original.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="\.\/assets\/([^"]+\.css)"[^>]*>/g), m => m[1]);
assert.ok(entry && baseStyles.length, 'index.html entry or base stylesheet missing');
const names = await fs.readdir(path.join(input, 'assets'));
const js = names.filter(name => name.endsWith('.js')).sort();
const enterprise = js.find(name => /^Enterprise-[\w-]+\.js$/.test(name));
assert.ok(enterprise, 'Enterprise chunk missing');
const imports = {};
await init;
for (const name of js) {
  let code = await read('assets/' + name);
  // Preserve cycles and lazy imports. Bare import-map aliases also resolve from embedded data URLs.
  for (const item of parse(code)[0].reverse()) {
    if (item.d === -2) continue; // import.meta
    assert.ok(item.n?.startsWith('./') && js.includes(item.n.slice(2)), 'unavailable module in ' + name + ': ' + item.n);
    const specifier = 'haci-offline/' + item.n.slice(2);
    code = code.slice(0, item.s) + (item.d === -1 ? specifier : JSON.stringify(specifier)) + code.slice(item.e);
  }
  // Vite's speculative network preload is unnecessary when the CSS and modules are already embedded.
  code = code.replace(/__vite__mapDeps\(\[[\d,]*\]\)/g, '[]');
  if (name === entry) {
    const route = /new URLSearchParams\(window\.location\.search\)\.get\((['"\x60])model\1\)/g;
    assert.equal(Array.from(code.matchAll(route)).length, 1, 'expected one browser entry selector');
    code = code.replace(route, '"enterprise"');
  }
  if (name === enterprise) {
    const alternate = /href:(['"\x60])\?model=circle\1/g;
    assert.ok(alternate.test(code), 'expected the additional web demo link');
    code = code.replace(alternate, 'href:' + JSON.stringify(fullWeb));
    code = code.replace(/(?:HACI )?Circle v1\.1 ↗/g, 'Webデモ / Online demo ↗');
  }
  imports['haci-offline/' + name] = 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
}

const styleName = prefix => {
  const matches = names.filter(name => name.startsWith(prefix + '-') && name.endsWith('.css'));
  assert.equal(matches.length, 1, 'missing or ambiguous stylesheet: ' + prefix);
  return matches[0];
};
const styles = [];
for (const name of [...baseStyles, styleName('circle'), styleName('Enterprise')]) {
  const css = await read('assets/' + name);
  assert.ok(!/<\/style|@import|url\(\s*['"]?(?!data:)[./a-zA-Z]/i.test(css), 'stylesheet has an external dependency: ' + name);
  styles.push('<style data-source="' + name + '">' + css + '</style>');
}
const licenses = {};
for (const name of (await fs.readdir(path.join(input, 'licenses'))).sort()) {
  licenses[name] = await read('licenses/' + name);
}
assert.ok(Object.keys(licenses).some(name => name.includes('OFL')), 'font license missing');
const json = data => JSON.stringify(data).replace(/</g, '\\u003c');
const html = original.replace(/<script\b[^>]*\bsrc=[^>]*><\/script>/g, '')
  .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g, '')
  .replace(/<title>.*?<\/title>/, '<title>HACI Enterprise v2.3</title>')
  .replace('</head>', () => [
    ...styles,
    '<script type="application/json" id="offline-source">' + json(source) + '</script>',
    '<script type="application/json" id="offline-licenses">' + json(licenses) + '</script>',
    '<script type="importmap">' + json({imports}) + '</script>',
    '<script type="module">import ' + JSON.stringify('haci-offline/' + entry) + ';</script>',
    '</head>'
  ].join('\n'));

await fs.mkdir(path.dirname(output), {recursive:true});
await fs.writeFile(output, html);
const file = { name:path.basename(output), bytes:Buffer.byteLength(html), sha256:hash(html) };
await fs.writeFile(output + '.manifest.json', JSON.stringify({
  version:'2.3', origin:source ? 'dist/source.json' : 'local rehearsal', source, inputs, file, fullWeb,
  packaging:'Embedded compiled modules, styles and license notices; local entry opens Enterprise, optional web demo is a link.'
}, null, 2) + '\n');
console.log(JSON.stringify({file, source, original_inputs:Object.keys(inputs).length}));
