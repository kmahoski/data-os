// Run with node --test tests/reference.test.mjs from this project root.
// Load the actual reference algorithms without a browser, network, or dependencies.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const sandbox = createContext({ window: {} });
for (const file of ['engine.js', 'network.js', 'samples.js']) {
  runInContext(read('reference/demo/' + file), sandbox, { filename: file });
}
const { Engine, Net } = sandbox.window;
const samples = runInContext('samples', sandbox);
const routes = Engine.parse(read('fixtures/routes.csv'));
const graph = rows => Net.build(rows, 0, 1);
const close = (actual, expected) => {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) < 1e-10,
    `Expected ${expected}, received ${actual}`);
};

test('Routes fixture pins the numeric and grouping contract across clients', () => {
  assert.equal(routes.graph, true);
  assert.deepEqual([...routes.headers], ['source', 'target', 'group', 'value']);
  assert.equal(routes.rows.length, 6);
  const [, , group, x] = Engine.profile(routes.headers, routes.rows);
  assert.equal(group.type, 'categorical');
  assert.deepEqual(Object.fromEntries(group.freq), { East: 3, West: 3 });
  assert.equal(x.type, 'numeric');
  assert.deepEqual([x.valid, x.missing, x.unique, x.invalid], [5, 1, 5, 0]);
  assert.deepEqual([x.min, x.q1, x.median, x.q3, x.max, x.mean], [1, 2, 3, 4, 5, 3]);
  close(x.sd, Math.sqrt(2.5));
});

test('Routes is a simple undirected graph with retained pair frequencies', () => {
  const g = graph(routes.rows);
  assert.deepEqual([g.nodes.length, g.edges.length, g.components, g.skipped], [6, 4, 2, 0]);
  close(g.density, 4 / 15);
  const a = g.nodes.find(n => n.id === 'A');
  assert.deepEqual([a.degree, a.frequency], [2, 4]);
  assert.deepEqual([...a.neighbors].sort(), ['B', 'C']);
  assert.equal(g.edges.find(e => e.source === 'A' && e.target === 'B').count, 3);
});

test('A filtered subset changes both the profile and the network without dropping blank measurements', () => {
  const west = routes.rows.filter(row => row[2] === 'West');
  const x = Engine.profile(routes.headers, west)[3];
  assert.deepEqual([west.length, x.missing, x.valid, x.mean], [3, 1, 2, 4]);
  close(x.sd, Math.SQRT2);
  const g = graph(west);
  assert.deepEqual([g.nodes.length, g.edges.length, g.components], [4, 3, 1]);
  assert.ok(g.nodes.some(n => n.id === 'D'));
  assert.equal(routes.rows.length, 6);
});

test('CSV handles a BOM, escaped quotes, separators and newlines within cells', () => {
  const csv = '\uFEFFcode,note\r\n001,"A, B"\r\n002,"line 1\n""line 2"""\r\n';
  const data = Engine.parse(csv);
  assert.deepEqual(structuredClone(data.rows), [['001', 'A, B'], ['002', 'line 1\n"line 2"']]);
  assert.equal(Engine.profile(data.headers, data.rows)[0].type, 'categorical');
  assert.deepEqual(Engine.parse(Engine.csv(data.headers, data.rows)).rows, data.rows);
  assert.equal(Engine.parse('key\tvalue\na\t0').format, 'tsv');
});

test('CSV export protects formula-like strings without turning negative numbers into text', () => {
  const out = Engine.csv(['metric', 'value'], [['=2+2', -5], ['@note', -0.25]]);
  assert.deepEqual(structuredClone(Engine.parse(out).rows), [["'=2+2", '-5'], ["'@note", '-0.25']]);
});

test('Malformed, empty and oversized imports fail with an explanation', () => {
  for (const [text, expected] of [
    ['   ', /choose/i], ['x,x\n1,2', /unique/i], ['x,y\n1', /expected/i],
    ['x\n"open', /unclosed/i], ['[{}]', /named fields/i], ['{"edges":[{}]}', /source/i],
    ['x\n' + '1\n'.repeat(25001), /25,000/],
    [Array.from({ length: 101 }, (_, i) => 'c' + i).join(','), /100 columns/],
    [JSON.stringify(Array(4001).fill(Object.fromEntries(Array.from({ length: 100 }, (_, i) => ['c' + i, 1])))), /400,000/]
  ]) assert.throws(() => Engine.parse(text), expected);
});

test('Sparse JSON, valid dates, booleans, long text and explicit type overrides', () => {
  const data = Engine.parse(JSON.stringify([
    { date: '2024-02-29', flag: false, n: 0, label: 'a'.repeat(100) },
    { date: '2025-01-01', flag: true, n: null }, { n: 'oops' }, { n: '   ' }
  ]));
  const [date, flag, n, label] = Engine.profile(data.headers, data.rows, { 2: 'numeric' });
  assert.equal(date.type, 'date');
  assert.deepEqual([date.min, date.max], ['2024-02-29', '2025-01-01']);
  assert.deepEqual([flag.type, flag.valid, flag.missing], ['boolean', 2, 2]);
  assert.deepEqual([n.valid, n.invalid, n.missing, n.mean, n.sd], [1, 1, 2, 0, null]);
  assert.equal(label.type, 'text');
  assert.equal(Engine.profile(['date'], [['2025-02-29']], { 0: 'date' })[0].invalid, 1);
});

test('Quantiles interpolate, constant columns have zero spread, all-missing summaries remain undefined', () => {
  const [a, b, c] = Engine.profile(['x', 'k', 'empty'], [[4, 3, ''], [2, 3, null], [3, 3, ' '], [1, 3, '']], { 2: 'numeric' });
  assert.deepEqual([a.q1, a.median, a.q3], [1.75, 2.5, 3.25]);
  assert.equal(b.sd, 0);
  assert.deepEqual([c.valid, c.mean, c.median, c.sd], [0, null, null, null]);
});

test('Histograms assign boundary values to the right and retain the maximum', () => {
  const bins = Engine.hist([[0], [1], [2], [3], [4], [''], ['oops']], 0, 4);
  assert.deepEqual(Array.from(bins, b => b.count), [1, 1, 1, 2]);
  assert.equal(Engine.hist([[1], [1]], 0)[0].count, 2);
  assert.equal(Engine.hist([['']], 0).length, 0);
});

test('Pearson correlation is pairwise complete and undefined for constants or a single pair', () => {
  close(Engine.correlation([[1, 4], [2, 3], [3, 2], ['', 7], [18, null]], 0, 1), -1);
  close(Engine.correlation([[1, 1], [2, 2], [3, 4]], 0, 1), 3 / Math.sqrt(28 / 3));
  assert.equal(Engine.correlation([[4, 5], [4, 9]], 0, 1), null);
  assert.equal(Engine.correlation([[1, 4], [2, '']], 0, 1), null);
});

test('Graph JSON maps tuples and object endpoints, ignoring isolated nodes, loops and incomplete links', () => {
  const data = Engine.parse(JSON.stringify({
    nodes: [{ id: 'isolated' }],
    links: [[1, 2, 7], { from: { id: 2 }, to: { name: '1' } }, [2, 2], [null, 2]]
  }));
  assert.deepEqual([...data.headers], ['source', 'target', 'weight']);
  const g = graph(data.rows);
  assert.deepEqual([g.nodes.length, g.edges.length, g.edges[0].count, g.skipped], [2, 1, 2, 2]);
  assert.equal(g.density, 1);
  assert.equal(graph([['X', 'X']]).density, 0);
});

test('Rendering caps do not change complete graph statistics', () => {
  const g = graph(Array.from({ length: 300 }, (_, i) => ['root', 'node' + i]));
  assert.deepEqual([g.nodes.length, g.edges.length, g.components], [301, 300, 1]);
  assert.ok(g.displayed <= 220 && g.displayed < g.nodes.length);
  assert.equal(g.nodes.find(n => n.id === 'root').degree, 300);
  const dense = graph(Array.from({ length: 50 }, (_, i) =>
    Array.from({ length: i }, (_, j) => [i, j])).flat());
  assert.deepEqual([dense.edges.length, dense.visibleEdges, dense.density], [1225, 1100, 1]);
});

test('Global Flights reproduces the overview and airport drill-down', () => {
  const s = samples.find(d => d.id === 'flights');
  const g = Net.build(s.rows, ...s.pair, s.map);
  assert.deepEqual([s.rows.length, s.headers.length, g.nodes.length, g.edges.length], [12480, 10, 78, 168]);
  assert.equal(Engine.profile(s.headers, s.rows).reduce((sum, f) => sum + f.missing, 0), 182);
  const jfk = s.rows.filter(row => s.pair.some(index => row[index] === 'JFK'));
  assert.equal(jfk.length, 916);
  assert.equal(g.nodes.find(n => n.id === 'JFK').frequency, jfk.length);
});

test('Iris species counts and Research Network sizes remain reproducible', () => {
  const iris = samples.find(d => d.id === 'iris');
  const species = Engine.profile(iris.headers, iris.rows)[4];
  assert.deepEqual(Object.fromEntries(species.freq), { Setosa: 50, Versicolor: 50, Virginica: 50 });
  const s = samples.find(d => d.id === 'research');
  const g = Net.build(s.rows, ...s.pair, s.map);
  assert.deepEqual([g.nodes.length, g.edges.length], [56, 91]);
});
