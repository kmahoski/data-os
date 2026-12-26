import Engine from "./engine.mjs";

export function endpoints(headers) {
  const find = (regex) => headers.findIndex((s) => regex.test(s.trim()));
  const a = find(/^(source|src|from|origin)$/i);
  const b = find(/^(target|dst|destination|to)$/i);
  return a >= 0 && b >= 0 ? [a, b] : [0, 1];
}

export function related(row, pair, id) {
  const [a, b] = pair.map((i) => String(row[i] ?? "").trim());
  return Boolean(a && b && a !== b && (id === a || id === b));
}

export function summaryBy(rows, measurement, category) {
  const groups = new Map();
  for (const row of rows) {
    if (Engine.blank(row[category])) continue;
    const id = String(row[category]);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push([row[measurement]]);
  }
  return Array.from(groups, ([name, values]) => ({ name, values }))
    .sort((a, b) => b.values.length - a.values.length)
    .slice(0, 25)
    .map(({ name, values }) => Engine.profile([name], values, ["numeric"])[0]);
}
