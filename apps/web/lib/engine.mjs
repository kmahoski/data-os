/* Data OS — browser-local import, profiling and descriptive statistics. */
const Engine = (() => {
  "use strict";
  const MAX_ROWS = 25000,
    MAX_COLS = 100,
    MAX_CELLS = 400000;
  /** @returns {never} */
  const fail = (message) => {
    throw new Error(message);
  };
  const blank = (v) =>
    v == null ||
    (typeof v === "number" ? !Number.isFinite(v) : String(v).trim() === "");
  const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  function num(v) {
    if (typeof v === "number") return Number.isFinite(v) ? v : null;
    if (typeof v !== "string" || !decimal.test(v.trim())) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  function checkSize(n, p) {
    if (n > MAX_ROWS) fail("Import up to 25,000 data rows at a time.");
    if (p > MAX_COLS) fail("Import up to 100 columns at a time.");
    if (n * p > MAX_CELLS)
      fail("The table exceeds 400,000 cells. Select fewer columns or rows.");
  }

  // Read the first unquoted line to distinguish common text delimiters.
  function delimiter(s) {
    let quoted = false,
      tabs = 0,
      commas = 0,
      semis = 0;
    for (const ch of s.replace(/^[ \r\n]+/, "")) {
      if (ch === '"') quoted = !quoted;
      if (quoted) continue;
      if (ch === "\r" || ch === "\n") break;
      if (ch === "\t") tabs++;
      if (ch === ",") commas++;
      if (ch === ";") semis++;
    }
    return tabs > commas && tabs >= semis ? "\t" : semis > commas ? ";" : ",";
  }

  // Quotes may contain delimiters, line breaks and escaped quote pairs.
  function readDelimited(s, sep) {
    let headers,
      row = [],
      value = "",
      quoted = false,
      closed = false,
      explicit = false;
    const rows = [];
    function field() {
      row.push(closed ? value : value.trim());
      checkSize(rows.length, row.length);
      value = "";
      closed = false;
    }
    function record() {
      field();
      if (explicit || row.length > 1 || !blank(row[0])) {
        if (!headers) {
          headers = row.map((v, i) => v.trim() || "Column " + (i + 1));
          if (new Set(headers).size !== headers.length)
            fail("Give each column a unique header before importing.");
        } else {
          if (headers.length !== row.length)
            fail(
              "Data row " +
                (rows.length + 1) +
                " has " +
                row.length +
                " fields. Expected " +
                headers.length +
                ".",
            );
          rows.push(row);
          checkSize(rows.length, headers.length);
        }
      }
      explicit = false;
      row = [];
    }
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (quoted) {
        if (c !== '"') value += c;
        else if (s[i + 1] === '"') {
          value += '"';
          i++;
        } else {
          quoted = false;
          closed = true;
        }
      } else if (c === sep) field();
      else if (c === "\n" || c === "\r") {
        record();
        if (c === "\r" && s[i + 1] === "\n") i++;
      } else if (closed) {
        if (!/\s/.test(c))
          fail(
            "Unexpected text after a closing quote. Check record " +
              (rows.length + 1) +
              ".",
          );
      } else if (c === '"') {
        if (value.trim())
          fail(
            "Unexpected quote. Wrap the entire field in quotes and double any internal quotes.",
          );
        quoted = true;
        explicit = true;
        value = "";
      } else value += c;
    }
    if (quoted)
      fail("Unclosed quoted field. Check the last quotation mark in the file.");
    record();
    if (!rows.length) fail("Include a header row and at least one data row.");
    const graph =
      /^(source|from)$/i.test(headers[0]) && /^(target|to)$/i.test(headers[1]);
    return { headers, rows, format: sep === "\t" ? "tsv" : "csv", graph };
  }

  const isRecord = (v) =>
    v !== null && typeof v === "object" && !Array.isArray(v);
  function endpoint(v) {
    if (isRecord(v)) v = v.id ?? v.name;
    if (v != null && typeof v === "object")
      fail("Each graph endpoint needs a single ID.");
    return v;
  }
  function edgeRecord(edge, i) {
    if (Array.isArray(edge) && (edge.length === 2 || edge.length === 3)) {
      const [source, target, weight] = edge;
      edge =
        edge.length === 3 ? { source, target, weight } : { source, target };
    }
    if (isRecord(edge)) {
      let source, target, rest;
      if ("source" in edge && "target" in edge)
        ({ source, target, ...rest } = edge);
      else if ("from" in edge && "to" in edge)
        ({ from: source, to: target, ...rest } = edge);
      if (rest)
        return { ...rest, source: endpoint(source), target: endpoint(target) };
    }
    fail(
      "Edge " +
        (i + 1) +
        " needs source and target IDs or a [source, target] pair.",
    );
  }
  function readJSON(s) {
    let data;
    try {
      data = JSON.parse(s);
    } catch {
      fail("Invalid JSON. Check commas, double quotes and brackets.");
    }
    let graph = false;
    if (isRecord(data)) {
      graph = true;
      data = data.links ?? data.edges;
    }
    if (!Array.isArray(data) || !data.length)
      fail(
        "Use a nonempty JSON array of records or an object with a links or edges array.",
      );
    checkSize(data.length, 0);
    const fields = new Set(graph ? ["source", "target"] : []);
    data.forEach((record, i) => {
      if (graph) record = data[i] = edgeRecord(record, i);
      if (!isRecord(record))
        fail("JSON row " + (i + 1) + " must be an object with named fields.");
      for (const k of Object.keys(record)) {
        if (!k.trim()) fail("Name all JSON fields before importing.");
        fields.add(k);
        checkSize(data.length, fields.size);
      }
    });
    if (!fields.size) fail("No named fields found in the JSON records.");
    const headers = Array.from(fields);
    const rows = data.map((record) =>
      headers.map((key) => {
        if (!Object.hasOwn(record, key) || record[key] == null) return "";
        const v = record[key];
        if (typeof v === "number" && !Number.isFinite(v))
          fail("A JSON number is too large to represent.");
        return typeof v === "object" ? JSON.stringify(v) : String(v);
      }),
    );
    return {
      headers,
      rows,
      format: "json",
      graph: graph || (headers[0] === "source" && headers[1] === "target"),
    };
  }

  /** @returns {{headers: string[], rows: string[][], graph:boolean,format:string}} */
  function parse(text, format = "auto") {
    if (typeof text !== "string" || !text.trim())
      fail("Choose a file or paste some data first.");
    const s = text.replace(/^\uFEFF/, "");
    const kind = String(format).toLowerCase().replace(/^\./, "");
    if (kind === "json" || (kind === "auto" && /^\s*[\[{]/.test(s)))
      return readJSON(s);
    if (kind === "tsv" || kind === "\t") return readDelimited(s, "\t");
    if (kind === "csv" || kind === ",") return readDelimited(s, ",");
    if (kind === "auto" || kind === "txt")
      return readDelimited(s, delimiter(s));
    return fail("Supported formats are CSV, TSV and JSON.");
  }

  // Require calendar-valid ISO dates. Interpret a zone-free wall time as UTC.
  function timestamp(v) {
    const s = String(v).trim();
    const match =
      /^(\d{4})-(\d{2})-(\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)?)?$/i.exec(
        s,
      );
    if (!match) return null;
    const d = new Date(s.slice(0, 10));
    if (!Number.isFinite(+d) || d.getUTCDate() !== Number(match[3]))
      return null;
    const time = Date.parse(
      s.length > 10 && !/(Z|[+-]\d\d:\d\d)$/i.test(s) ? s + "Z" : s,
    );
    return Number.isFinite(time) ? time : null;
  }
  const isBool = (v) => /^(true|false|yes|no)$/i.test(String(v).trim());
  function infer(values, unique) {
    if (!values.length) return "categorical";
    if (values.every((v) => num(v) !== null)) {
      // Leading zeros in integer strings commonly encode postal codes or IDs.
      return values.some((v) => /^0\d+$/.test(String(v).trim()))
        ? "categorical"
        : "numeric";
    }
    if (values.every(isBool)) return "boolean";
    if (values.every((v) => timestamp(v) !== null)) return "date";
    if (
      (unique > 40 && unique / values.length > 0.8) ||
      values.some((v) => String(v).length > 80)
    )
      return "text";
    return "categorical";
  }
  function quantile(sorted, p) {
    const at = (sorted.length - 1) * p,
      i = Math.floor(at),
      t = at - i;
    return t ? sorted[i] * (1 - t) + sorted[i + 1] * t : sorted[i];
  }

  // Center before summing to retain precision for measurements with a large
  // common baseline. Scale deviations to keep their squares in range.
  function moments(x) {
    const center = x[0];
    let sum = 0,
      correction = 0;
    for (const v of x) {
      const delta = v - center - correction,
        next = sum + delta;
      correction = next - sum - delta;
      sum = next;
    }
    if (!Number.isFinite(sum)) {
      let scale = 0;
      for (const v of x) scale = Math.max(scale, Math.abs(v));
      const m = moments(x.map((v) => v / scale));
      return {
        ...m,
        mean: m.mean * scale,
        sd: m.sd == null ? null : m.sd * scale,
      };
    }
    const offset = sum / x.length,
      mean = center + offset;
    const residuals = x.map((v) => v - center - offset);
    let scale = 0;
    for (const v of residuals) scale = Math.max(scale, Math.abs(v));
    if (!scale) return { mean, sd: x.length > 1 ? 0 : null, normalized: null };
    let ss = 0;
    for (const v of residuals) ss += (v / scale) ** 2;
    const norm = Math.sqrt(ss);
    const sd = scale * Math.sqrt(ss / (x.length - 1));
    return { mean, sd, normalized: residuals.map((v) => v / scale / norm) };
  }
  function profile(headers, rows, overrides = {}) {
    return headers.map((name, index) => {
      const values = [],
        freq = new Map();
      for (const row of rows) {
        const v = row[index];
        if (blank(v)) continue;
        values.push(v);
        const key = String(v);
        freq.set(key, (freq.get(key) || 0) + 1);
      }
      const requested = overrides[index];
      const type = [
        "numeric",
        "categorical",
        "date",
        "boolean",
        "text",
      ].includes(requested)
        ? requested
        : infer(values, freq.size);
      const count = values.length;
      const info = {
        name,
        index,
        type,
        count,
        missing: rows.length - count,
        unique: freq.size,
        valid: count,
        invalid: 0,
        mean: null,
        sd: null,
        min: null,
        q1: null,
        median: null,
        q3: null,
        max: null,
        freq: Array.from(freq).sort((a, b) => b[1] - a[1]),
      };
      if (type === "numeric") {
        const x = values
          .map(num)
          .filter((v) => v !== null)
          .sort((a, b) => a - b);
        info.valid = x.length;
        if (x.length) {
          const { mean, sd } = moments(x);
          Object.assign(info, {
            mean,
            sd: Number.isFinite(sd) ? sd : null,
            min: x[0],
            q1: quantile(x, 0.25),
            median: quantile(x, 0.5),
            q3: quantile(x, 0.75),
            max: x[x.length - 1],
          });
        }
      } else if (type === "date") {
        let low = Infinity,
          high = -Infinity;
        for (const v of values) {
          const time = timestamp(v);
          if (time == null) {
            info.valid--;
            continue;
          }
          if (time < low) {
            low = time;
            info.min = String(v);
          }
          if (time > high) {
            high = time;
            info.max = String(v);
          }
        }
      } else if (type === "boolean") info.valid = values.filter(isBool).length;
      info.invalid = count - info.valid;
      return info;
    });
  }

  function correlation(rows, i, j) {
    const x = [],
      y = [];
    for (const row of rows) {
      const a = num(row[i]),
        b = num(row[j]);
      if (a !== null && b !== null) {
        x.push(a);
        y.push(b);
      }
    }
    if (x.length < 2) return null;
    const a = moments(x).normalized,
      b = moments(y).normalized;
    if (!a || !b) return null;
    let r = 0;
    for (let k = 0; k < a.length; k++) r += a[k] * b[k];
    return Math.abs(1 - Math.abs(r)) < 1e-14
      ? Math.sign(r)
      : Math.max(-1, Math.min(1, r));
  }
  function hist(rows, i, bins = 12) {
    const values = [];
    let lo = Infinity,
      hi = -Infinity;
    for (const row of rows) {
      const v = num(row[i]);
      if (v === null) continue;
      values.push(v);
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    if (!values.length) return [];
    if (lo === hi) return [{ lo, hi, count: values.length }];
    const n = Math.min(1000, Math.max(1, Math.floor(num(bins) ?? 12)));
    const width = hi - lo;
    const boundary = (k) =>
      Number.isFinite(width)
        ? lo + width * (k / n)
        : lo * (1 - k / n) + hi * (k / n);
    const out = Array.from({ length: n }, (_, k) => ({
      lo: k ? boundary(k) : lo,
      hi: k === n - 1 ? hi : boundary(k + 1),
      count: 0,
    }));
    // Left closed and right open, except the final bin includes the maximum.
    for (const v of values) {
      let a = 0,
        b = n - 1;
      while (a < b) {
        const k = (a + b) >> 1;
        if (v < out[k].hi) b = k;
        else a = k + 1;
      }
      out[a].count++;
    }
    return out;
  }
  function csv(headers, rows) {
    function cell(v) {
      let s = v == null ? "" : String(v);
      // Keep untrusted string cells and headers literal in spreadsheet readers.
      if (
        /^[\t\r\n]/.test(s) ||
        (/^[\s\u0000-\u001f]*[=+@\-＝＋＠－]/.test(s) && num(s) === null)
      )
        s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return [headers, ...rows]
      .map((row) => row.map(cell).join(","))
      .join("\r\n");
  }
  return { timestamp, parse, profile, num, blank, correlation, hist, csv };
})();

export default Engine;
