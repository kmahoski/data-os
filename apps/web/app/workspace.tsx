"use client";

import { useMemo, useState, useRef, useCallback } from "react";
import Engine from "../lib/engine.mjs";
import Net from "../lib/network.mjs";
import { samples } from "../lib/samples.mjs";
import { related, endpoints, summaryBy } from "../lib/analysis.mjs";
import {
  fmt,
  type Dataset,
  type Field,
  type Graph,
  type Vertex,
  type Row,
} from "../lib/domain";
import { Icon, Network, Plot } from "./figures";

const tabs = {
  overview: "Overview",
  table: "Data table",
  stats: "Statistics",
  charts: "Visualizations",
  network: "Graph explorer",
};
type Tab = keyof typeof tabs;
const fixture: Dataset = {
  id: "routes",
  name: "Route Fixture",
  file: "routes.csv",
  pair: [0, 1],
  info: "Six records shared with the Apple clients.",
  ...Engine.parse(
    "source,target,group,value\nA,B,East,1\nB,A,East,2\nA,C,West,3\nC,D,West,\nE,F,East,4\nA,B,West,5",
  ),
};
const examples: Dataset[] = [...(samples as Dataset[]), fixture];
const meterNames = [
  "Total rows",
  "Columns",
  "Missing values",
  "Duplicate rows",
];
const meters = ["rows", "columns", "missing", "copy"] as const;

function download(name: string, content: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([content], { type: "text/csv;charset=utf-8" }),
  );
  a.download = name.replace(/[^a-z0-9_-]+/gi, "-") + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export default function Workspace() {
  const [personal, setPersonal] = useState<Dataset[]>([]);
  const [current, setCurrent] = useState(examples[0]);
  const [message, setMessage] = useState("");
  const [drawer, setDrawer] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const dialog = useRef<HTMLDialogElement>(null);
  const paste = useRef<HTMLTextAreaElement>(null);
  const choose = (d: Dataset) => {
    setCurrent(d);
    setTab("overview");
    setDrawer(false);
  };
  async function load(file?: File) {
    try {
      if (file && file.size > 1e7)
        throw Error("Select a file of 10 MB or less.");
      const source = file ? await file.text() : paste.current?.value || "";
      if (source.length > 1e7)
        throw Error("This import exceeds the text limit.");
      const result = Engine.parse(source);
      const d: Dataset = {
        ...result,
        id: crypto.randomUUID(),
        name: file?.name || "Pasted data " + (personal.length + 1),
        file: file?.name || "clipboard." + result.format,
        info: "In memory until this tab reloads.",
      };
      setPersonal((old) => [d, ...old]);
      choose(d);
      dialog.current?.close();
      setMessage("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Import failed. Check the file format.",
      );
    }
  }
  const open = () => {
    setDrawer(false);
    setMessage("");
    if (paste.current) paste.current.value = "";
    dialog.current?.showModal();
  };
  return (
    <div id="shell" className={drawer ? "mobileOpen" : ""}>
      <a className="skip" href="#content">
        Skip to analysis
      </a>
      {drawer && (
        <button
          id="shade"
          aria-label="Dismiss menu"
          onClick={() => setDrawer(false)}
        />
      )}
      <aside id="sidebar" aria-label="Workspace">
        <div className="logo">
          <img src="/mark.svg" width={32} height={32} alt="" />
          Data OS
        </div>
        <div className="rail">
          <div className="eyebrow">Workspace</div>
          <nav>
            {(Object.keys(tabs) as Tab[]).map((id) => (
              <button
                key={id}
                className={"nav " + (id === tab ? "active" : "")}
                aria-current={id === tab ? "page" : undefined}
                onClick={() => {
                  setTab(id);
                  setDrawer(false);
                }}
              >
                <Icon name={id} />
                {tabs[id]}
              </button>
            ))}
          </nav>
          <div className="rule" />
          <div className="eyebrow">
            Datasets{" "}
            <button className="ib" aria-label="Add dataset" onClick={open}>
              <Icon name="plus" />
            </button>
          </div>
          {[...examples, ...personal].map((d) => (
            <button
              className={"nav dataset " + (d === current ? "current" : "")}
              key={d.id}
              onClick={() => choose(d)}
            >
              <Icon name={d.graph ? "network" : "table"} />
              <span>{d.name}</span>
              {d === current && <i />}
            </button>
          ))}
        </div>
        <div className="bottom">
          <p className="local">
            <Icon name="shield" />
            Browser-local analysis
          </p>
        </div>
      </aside>
      <div id="workspace">
        <header id="top">
          <div className="inline crumb">
            <button
              className="ib toggle"
              aria-label="Toggle navigation"
              aria-expanded={drawer}
              onClick={() => setDrawer(!drawer)}
            >
              <Icon name="panel" />
            </button>
            <span className="pre">Workspace</span>
            <span className="pre slash">/</span>
            <strong>{tabs[tab]}</strong>
          </div>
          <button className="btn primary" onClick={open}>
            <Icon name="import" />
            Import data
          </button>
        </header>
        <Analysis key={current.id} data={current} tab={tab} go={setTab} />
      </div>
      <dialog ref={dialog} aria-labelledby="title">
        <div className="dhead">
          <h2 id="title">Import data</h2>
          <button
            className="ib"
            onClick={() => dialog.current?.close()}
            aria-label="Close"
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="dbody">
          <label className="drop">
            Select CSV, TSV or JSON
            <input
              type="file"
              accept=".csv,.tsv,.json,.txt"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void load(file);
                e.target.value = "";
              }}
            />
          </label>
          <p>Or paste a table with headers or JSON records.</p>
          <textarea
            aria-label="Paste data"
            placeholder="source,target,weight"
            ref={paste}
          />
          <p className="note">
            Session only. Reloading clears your imports. Limit of 25,000 rows,
            100 columns, 400,000 cells and 10 MB. Graph JSON uses links or
            edges, excluding standalone node records.
          </p>
          {message && (
            <p role="alert" className="warning">
              {message}
            </p>
          )}
        </div>
        <div className="dfoot">
          <button className="btn primary" onClick={() => load()}>
            Import pasted data
          </button>
        </div>
      </dialog>
      <div id="tip" hidden />
    </div>
  );
}

function Analysis({
  data,
  tab,
  go,
}: {
  data: Dataset;
  tab: Tab;
  go: (x: Tab) => void;
}) {
  const base = useMemo(
    () => Engine.profile(data.headers, data.rows) as Field[],
    [data],
  );
  const [pair, setPair] = useState<number[]>(
    () => data.pair ?? endpoints(data.headers),
  );
  const [chosen, setChosen] = useState<string | null>(null);
  const [node, setNode] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [i, setI] = useState(
    () => base.find((f) => f.type === "numeric")?.index ?? 0,
  );
  const [j, setJ] = useState(-1);
  const [group, setGroup] = useState(
    () =>
      base.find((f) => f.type === "categorical" && f.unique < 25)?.index ?? -1,
  );
  const [period, setPeriod] = useState("Weekly");
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState<[number, string] | null>(null);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.rows.filter(
      (r) =>
        (!q || r.some((cell) => String(cell).toLowerCase().includes(q))) &&
        (!filter || String(r[filter[0]]) === filter[1]) &&
        (node === null || related(r, pair, node)),
    );
  }, [data, query, pair, node, filter]);
  const fields = useMemo(
    () =>
      Engine.profile(
        data.headers,
        rows,
        base.map((f) => f.type),
      ) as Field[],
    [rows, data, base],
  );
  const metrics = useMemo(
    () => [
      rows.length,
      fields.length,
      fields.reduce((n, f) => n + f.missing, 0),
      rows.length - new Set(rows.map((r) => JSON.stringify(r))).size,
    ],
    [rows, fields],
  );
  const known = !!data.map && pair.every((n) => data.pair?.includes(n));
  const graph = useMemo(
    () =>
      fields.length > 1
        ? (Net.build(
            rows,
            pair[0],
            pair[1],
            known ? data.map : undefined,
          ) as Graph)
        : null,
    [fields, pair, rows, data, known],
  );
  const navigate = useCallback(
    (n: Vertex) => {
      setChosen(n.id);
      go("network");
    },
    [go],
  );
  const selected = graph?.nodes.find((n) => n.id === chosen);
  const numeric = fields.filter((f) => f.type === "numeric");
  const x =
    tab === "overview"
      ? (fields.find((f) => f.type === "date") ?? numeric[0] ?? fields[0])
      : fields[i];
  const y =
    tab === "overview" && x.type === "numeric"
      ? numeric[1]
      : tab === "charts" &&
          x.type === "numeric" &&
          fields[j]?.type === "numeric"
        ? fields[j]
        : undefined;
  const by = fields[group];
  const split =
    by && by.index !== i && x.type === "numeric" && tab === "stats"
      ? (summaryBy(rows, i, group) as Field[])
      : [];
  const flights = data.id === "flights" && x.index === 0 && x.type === "date";
  const hasFilter = !!(query || node || filter);
  const reset = () => {
    setNode(null);
    setQuery("");
    setFilter(null);
    setPage(0);
    setChosen(null);
  };
  const options = fields.map((f) => (
    <option value={f.index} key={f.index}>
      {f.name}
    </option>
  ));
  const axis = (
    <label className="field">
      <span>{tab === "stats" ? "Measurement" : "X axis"}</span>
      <select
        value={i}
        onChange={(e) => {
          setI(+e.target.value);
          setJ(-1);
        }}
      >
        {options}
      </select>
    </label>
  );
  const time =
    x.type === "date" ? (
      <select
        className="compact"
        aria-label="Interval"
        value={period}
        onChange={(e) => setPeriod(e.target.value)}
      >
        {["Daily", "Weekly", "Monthly"].map((p) => (
          <option key={p}>{p}</option>
        ))}
      </select>
    ) : null;
  const detail = (f: Field) => {
    setI(f.index);
    setJ(-1);
    go("stats");
  };
  const grouped = (index: number, value: string) => {
    setFilter([index, value]);
    setPage(0);
    go("overview");
  };
  const plot = (
    <div className={"card chart " + (tab === "overview" ? "" : "big")}>
      <div className="chartbar">
        <h2>
          {flights ? "Flight volume" : y ? x.name + " vs. " + y.name : x.name}
        </h2>
        <div className="inline">
          {time}
          {tab === "overview" && (
            <button
              className="ib"
              aria-label="Open visualization"
              onClick={() => {
                setI(x.index);
                setJ(y?.index ?? -1);
                go("charts");
              }}
            >
              <Icon name="expand" />
            </button>
          )}
        </div>
      </div>
      <Plot
        rows={rows}
        x={x}
        y={y}
        period={period}
        flights={flights}
        group={y && by && by.unique <= 6 ? by : undefined}
      />
    </div>
  );
  const preview =
    graph && data.graph ? (
      <div className="card chart">
        <div className="chartbar">
          <h2>{flights ? "Route network" : "Network overview"}</h2>
          <button
            className="ib"
            aria-label="Open graph explorer"
            onClick={() => go("network")}
          >
            <Icon name="expand" />
          </button>
        </div>
        <div className="sub">
          {fmt(graph.nodes.length)} nodes · {fmt(graph.edges.length)} edges{" "}
          {graph.displayed < graph.nodes.length
            ? "· " + graph.displayed + " nodes shown"
            : ""}
        </div>
        <Network
          graph={graph}
          active={null}
          compact
          onSelect={navigate}
          regions={known ? data.regions : undefined}
        />
      </div>
    ) : (
      <section className="card pad">
        <h2>{(by ?? x).name} · Top values</h2>
        <Frequencies field={by ?? x} choose={grouped} />
      </section>
    );
  return (
    <main id="content" tabIndex={-1}>
      <div className="heading">
        <div className="dtitle">
          <h1>{data.name}</h1>
          <p className="meta">{data.info}</p>
        </div>
        <div className="acts inline">
          <label className="miniinput">
            <Icon name="search" />
            <input
              aria-label="Filter rows"
              type="search"
              placeholder="Filter rows"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
            />
          </label>
          <button
            className="btn"
            onClick={() => download(data.name, Engine.csv(data.headers, rows))}
          >
            <Icon name="export" />
            Export CSV
          </button>
        </div>
      </div>
      {hasFilter && (
        <div className="chips">
          {node && <span>Linked to {node}</span>}
          {filter && (
            <span>
              {fields[filter[0]].name} = {filter[1]}
            </span>
          )}
          <button className="link" onClick={reset}>
            Clear filters
          </button>
          <small>
            {fmt(rows.length)} of {fmt(data.rows.length)} rows
          </small>
        </div>
      )}
      {!rows.length ? (
        <div className="card blank">
          No matching records.{" "}
          <button className="link" onClick={reset}>
            Reset selection
          </button>
        </div>
      ) : (
        <>
          {tab === "overview" && (
            <>
              <div className="metrics">
                {metrics.map((v, k) => (
                  <div className="card metric" key={meters[k]}>
                    <div
                      className={
                        "tile " + ["mint", "blue", "amber", "purple"][k]
                      }
                    >
                      <Icon name={meters[k]} size={22} />
                    </div>
                    <div>
                      <div className="label">{meterNames[k]}</div>
                      <div className="value">{fmt(v)}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="panels">
                {plot}
                {preview}
              </div>
              <section className="card">
                <div className="sectionbar">
                  <h2>Column profiles</h2>
                  <button className="btn compact" onClick={() => go("table")}>
                    View data table
                  </button>
                </div>
                <div className="scroller">
                  <table>
                    <thead>
                      <tr>
                        {[
                          "Column",
                          "Type",
                          "Unique",
                          "Missing",
                          "Mean",
                          "Sample SD",
                        ].map((t) => (
                          <th key={t}>{t}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {fields.map((f) => (
                        <tr key={f.index}>
                          <td>
                            <button className="name" onClick={() => detail(f)}>
                              {f.name}
                            </button>
                          </td>
                          <td>
                            <span className={"type " + f.type}>{f.type}</span>
                          </td>
                          <td>{fmt(f.unique)}</td>
                          <td>{fmt(f.missing)}</td>
                          <td>{fmt(f.mean)}</td>
                          <td>{fmt(f.sd)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
          {tab === "table" && (
            <section className="card">
              <div className="sectionbar">
                <h2>Data table</h2>
                <small>{fmt(rows.length)} rows</small>
              </div>
              <div className="scroller">
                <table>
                  <thead>
                    <tr>
                      {fields.map((f) => (
                        <th key={f.index}>{f.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(page * 20, page * 20 + 20).map((r, k) => (
                      <tr key={k}>
                        {r.map((v, c) => (
                          <td title={String(v)} key={c}>
                            {Engine.blank(v) ? "—" : v}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="pages">
                <button
                  className="btn compact"
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </button>
                {page + 1} / {Math.ceil(rows.length / 20)}
                <button
                  className="btn compact"
                  disabled={(page + 1) * 20 >= rows.length}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </button>
              </div>
            </section>
          )}
          {tab === "stats" && (
            <>
              <section className="card pad">
                <div className="controls">
                  {axis}
                  <label className="field">
                    <span>Group by</span>
                    <select
                      value={group}
                      onChange={(e) => setGroup(+e.target.value)}
                    >
                      <option value={-1}>None</option>
                      {options}
                    </select>
                  </label>
                </div>
                <div className="statflex">
                  <div className="info">
                    {Object.entries({
                      Valid: x.valid,
                      Missing: x.missing,
                      Unique: x.unique,
                      Mean: x.mean,
                      "Sample SD": x.sd,
                      Minimum: x.min,
                      Q1: x.q1,
                      Median: x.median,
                      Q3: x.q3,
                      Maximum: x.max,
                    }).map(([k, v]) => (
                      <div key={k}>
                        <span>{k}</span>
                        <b>{fmt(v)}</b>
                      </div>
                    ))}
                  </div>
                  <div>
                    <h2>Top values</h2>
                    <Frequencies field={x} choose={grouped} />
                  </div>
                </div>
              </section>
              {split.length > 0 && (
                <section className="card">
                  <div className="sectionbar">
                    <h2>
                      {x.name} by {by.name} · Top 25
                    </h2>
                  </div>
                  <div className="scroller">
                    <table>
                      <thead>
                        <tr>
                          <th>Group</th>
                          <th>Valid</th>
                          <th>Mean</th>
                          <th>Median</th>
                          <th>Sample SD</th>
                        </tr>
                      </thead>
                      <tbody>
                        {split.map((g) => (
                          <tr key={g.name}>
                            <td>
                              <button onClick={() => grouped(group, g.name)}>
                                {g.name}
                              </button>
                            </td>
                            <td>{fmt(g.valid)}</td>
                            <td>{fmt(g.mean)}</td>
                            <td>{fmt(g.median)}</td>
                            <td>{fmt(g.sd)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
              {x.type === "numeric" && numeric.length > 1 && (
                <section className="card pad">
                  <h2>Pearson correlation with {x.name}</h2>
                  <p className="note">
                    Pairwise complete rows. Choose a coefficient to inspect it.
                    A dash means undefined.
                  </p>
                  {numeric
                    .filter((n) => n.index !== i)
                    .map((f) => (
                      <button
                        className="nline"
                        key={f.index}
                        onClick={() => {
                          setJ(f.index);
                          go("charts");
                        }}
                      >
                        {f.name}
                        <b>{fmt(Engine.correlation(rows, i, f.index))}</b>
                      </button>
                    ))}
                </section>
              )}
            </>
          )}
          {tab === "charts" && (
            <>
              <div className="card pad">
                <div className="controls">
                  {axis}
                  {x.type === "numeric" && (
                    <label className="field">
                      <span>Y axis</span>
                      <select value={j} onChange={(e) => setJ(+e.target.value)}>
                        <option value={-1}>Histogram</option>
                        {numeric.map((f) => (
                          <option key={f.index} value={f.index}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {y && (
                    <label className="field">
                      <span>Color by</span>
                      <select
                        value={by?.unique <= 6 ? group : -1}
                        onChange={(e) => setGroup(+e.target.value)}
                      >
                        <option value={-1}>None</option>
                        {fields
                          .filter((f) => f.unique <= 6)
                          .map((f) => (
                            <option key={f.index} value={f.index}>
                              {f.name}
                            </option>
                          ))}
                      </select>
                    </label>
                  )}
                </div>
                <p className="note">
                  {y
                    ? "Pearson r = " +
                      fmt(Engine.correlation(rows, i, j)) +
                      ". Plot capped at 3,500 complete pairs. Correlation uses every complete pair."
                    : x.type === "date"
                      ? "Observed time periods in UTC. Weeks start on Wednesday. For flights the last week includes December 31."
                      : x.type === "numeric"
                        ? "Nonmissing values in equal-width intervals."
                        : "Most frequent nonmissing values."}
                </p>
              </div>
              {plot}
            </>
          )}
          {tab === "network" &&
            (graph ? (
              <section className="card pad">
                <div className="controls">
                  {pair.map((col, k) => (
                    <label className="field" key={k}>
                      <span>{k ? "Target" : "Source"}</span>
                      <select
                        value={col}
                        onChange={(e) => {
                          const next = [...pair];
                          next[k] = +e.target.value;
                          if (next[1 - k] === next[k]) next[1 - k] = col;
                          setPair(next);
                          setChosen(null);
                          setNode(null);
                          setPage(0);
                        }}
                      >
                        {options}
                      </select>
                    </label>
                  ))}
                </div>
                <div className="numbers">
                  {Object.entries({
                    Nodes: graph.nodes.length,
                    Edges: graph.edges.length,
                    Components: graph.components,
                    "Density (%)": graph.density * 100,
                  }).map(([k, v]) => (
                    <div key={k}>
                      {k}
                      <b>{fmt(v)}</b>
                    </div>
                  ))}
                </div>
                <div className="graphgrid">
                  <div className="scene">
                    <Network
                      graph={graph}
                      compact={false}
                      onSelect={navigate}
                      active={selected?.id ?? null}
                      regions={known ? data.regions : undefined}
                    />
                  </div>
                  <div className="inspector">
                    <div id="nodeinfo">
                      {selected && (
                        <>
                          <button
                            className="link"
                            onClick={() => setChosen(null)}
                          >
                            All nodes
                          </button>
                          <h2>{selected.id}</h2>
                          <p>
                            {selected.degree} neighbors · {selected.frequency}{" "}
                            rows
                          </p>
                          <button
                            className="btn compact"
                            onClick={() => {
                              setNode(selected.id);
                              setPage(0);
                              go("table");
                            }}
                          >
                            Show related rows
                          </button>
                        </>
                      )}
                      <div className="nhead">
                        {selected ? "Neighbors" : "Top nodes"}
                        <span>Degree</span>
                      </div>
                      {graph.nodes
                        .filter(
                          (n) => !selected || selected.neighbors.includes(n.id),
                        )
                        .slice(0, 50)
                        .map((n) => (
                          <button
                            className="nline"
                            key={n.id}
                            onClick={() => navigate(n)}
                          >
                            <span>{n.id}</span>
                            <b>{n.degree}</b>
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
                <p className="note">
                  Undirected graph. Repeated pairs count once. {graph.skipped}{" "}
                  rows with missing endpoints or self-links excluded. Showing{" "}
                  {graph.displayed} nodes and {graph.visibleEdges} links.
                  Metrics use the entire selection.
                </p>
              </section>
            ) : (
              <p>Choose a dataset with at least two columns.</p>
            ))}
        </>
      )}
    </main>
  );
}

function Frequencies({
  field,
  choose,
}: {
  field: Field;
  choose: (i: number, value: string) => void;
}) {
  return (
    <div className="bars">
      {field.freq.slice(0, 5).map(([s, n]) => (
        <button className="freq" key={s} onClick={() => choose(field.index, s)}>
          <span>{s}</span>
          <b>
            {fmt(n)} · {fmt((n * 100) / field.count, 1)}%
          </b>
          <i>
            <em
              style={{
                width: (n / field.freq[0][1]) * 100 + "%",
                background: "#0eab86",
              }}
            />
          </i>
        </button>
      ))}
      {!field.count && <p>No values</p>}
    </div>
  );
}
