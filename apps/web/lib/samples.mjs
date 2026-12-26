// Iris (Fisher 1936) via the corrected scikit-learn sample. Measurements in cm.
const iris = [
  ["5.1", "3.5", "1.4", "0.2", "Setosa"],
  ["4.9", "3.0", "1.4", "0.2", "Setosa"],
  ["4.7", "3.2", "1.3", "0.2", "Setosa"],
  ["4.6", "3.1", "1.5", "0.2", "Setosa"],
  ["5.0", "3.6", "1.4", "0.2", "Setosa"],
  ["5.4", "3.9", "1.7", "0.4", "Setosa"],
  ["4.6", "3.4", "1.4", "0.3", "Setosa"],
  ["5.0", "3.4", "1.5", "0.2", "Setosa"],
  ["4.4", "2.9", "1.4", "0.2", "Setosa"],
  ["4.9", "3.1", "1.5", "0.1", "Setosa"],
  ["5.4", "3.7", "1.5", "0.2", "Setosa"],
  ["4.8", "3.4", "1.6", "0.2", "Setosa"],
  ["4.8", "3.0", "1.4", "0.1", "Setosa"],
  ["4.3", "3.0", "1.1", "0.1", "Setosa"],
  ["5.8", "4.0", "1.2", "0.2", "Setosa"],
  ["5.7", "4.4", "1.5", "0.4", "Setosa"],
  ["5.4", "3.9", "1.3", "0.4", "Setosa"],
  ["5.1", "3.5", "1.4", "0.3", "Setosa"],
  ["5.7", "3.8", "1.7", "0.3", "Setosa"],
  ["5.1", "3.8", "1.5", "0.3", "Setosa"],
  ["5.4", "3.4", "1.7", "0.2", "Setosa"],
  ["5.1", "3.7", "1.5", "0.4", "Setosa"],
  ["4.6", "3.6", "1.0", "0.2", "Setosa"],
  ["5.1", "3.3", "1.7", "0.5", "Setosa"],
  ["4.8", "3.4", "1.9", "0.2", "Setosa"],
  ["5.0", "3.0", "1.6", "0.2", "Setosa"],
  ["5.0", "3.4", "1.6", "0.4", "Setosa"],
  ["5.2", "3.5", "1.5", "0.2", "Setosa"],
  ["5.2", "3.4", "1.4", "0.2", "Setosa"],
  ["4.7", "3.2", "1.6", "0.2", "Setosa"],
  ["4.8", "3.1", "1.6", "0.2", "Setosa"],
  ["5.4", "3.4", "1.5", "0.4", "Setosa"],
  ["5.2", "4.1", "1.5", "0.1", "Setosa"],
  ["5.5", "4.2", "1.4", "0.2", "Setosa"],
  ["4.9", "3.1", "1.5", "0.2", "Setosa"],
  ["5.0", "3.2", "1.2", "0.2", "Setosa"],
  ["5.5", "3.5", "1.3", "0.2", "Setosa"],
  ["4.9", "3.6", "1.4", "0.1", "Setosa"],
  ["4.4", "3.0", "1.3", "0.2", "Setosa"],
  ["5.1", "3.4", "1.5", "0.2", "Setosa"],
  ["5.0", "3.5", "1.3", "0.3", "Setosa"],
  ["4.5", "2.3", "1.3", "0.3", "Setosa"],
  ["4.4", "3.2", "1.3", "0.2", "Setosa"],
  ["5.0", "3.5", "1.6", "0.6", "Setosa"],
  ["5.1", "3.8", "1.9", "0.4", "Setosa"],
  ["4.8", "3.0", "1.4", "0.3", "Setosa"],
  ["5.1", "3.8", "1.6", "0.2", "Setosa"],
  ["4.6", "3.2", "1.4", "0.2", "Setosa"],
  ["5.3", "3.7", "1.5", "0.2", "Setosa"],
  ["5.0", "3.3", "1.4", "0.2", "Setosa"],
  ["7.0", "3.2", "4.7", "1.4", "Versicolor"],
  ["6.4", "3.2", "4.5", "1.5", "Versicolor"],
  ["6.9", "3.1", "4.9", "1.5", "Versicolor"],
  ["5.5", "2.3", "4.0", "1.3", "Versicolor"],
  ["6.5", "2.8", "4.6", "1.5", "Versicolor"],
  ["5.7", "2.8", "4.5", "1.3", "Versicolor"],
  ["6.3", "3.3", "4.7", "1.6", "Versicolor"],
  ["4.9", "2.4", "3.3", "1.0", "Versicolor"],
  ["6.6", "2.9", "4.6", "1.3", "Versicolor"],
  ["5.2", "2.7", "3.9", "1.4", "Versicolor"],
  ["5.0", "2.0", "3.5", "1.0", "Versicolor"],
  ["5.9", "3.0", "4.2", "1.5", "Versicolor"],
  ["6.0", "2.2", "4.0", "1.0", "Versicolor"],
  ["6.1", "2.9", "4.7", "1.4", "Versicolor"],
  ["5.6", "2.9", "3.6", "1.3", "Versicolor"],
  ["6.7", "3.1", "4.4", "1.4", "Versicolor"],
  ["5.6", "3.0", "4.5", "1.5", "Versicolor"],
  ["5.8", "2.7", "4.1", "1.0", "Versicolor"],
  ["6.2", "2.2", "4.5", "1.5", "Versicolor"],
  ["5.6", "2.5", "3.9", "1.1", "Versicolor"],
  ["5.9", "3.2", "4.8", "1.8", "Versicolor"],
  ["6.1", "2.8", "4.0", "1.3", "Versicolor"],
  ["6.3", "2.5", "4.9", "1.5", "Versicolor"],
  ["6.1", "2.8", "4.7", "1.2", "Versicolor"],
  ["6.4", "2.9", "4.3", "1.3", "Versicolor"],
  ["6.6", "3.0", "4.4", "1.4", "Versicolor"],
  ["6.8", "2.8", "4.8", "1.4", "Versicolor"],
  ["6.7", "3.0", "5.0", "1.7", "Versicolor"],
  ["6.0", "2.9", "4.5", "1.5", "Versicolor"],
  ["5.7", "2.6", "3.5", "1.0", "Versicolor"],
  ["5.5", "2.4", "3.8", "1.1", "Versicolor"],
  ["5.5", "2.4", "3.7", "1.0", "Versicolor"],
  ["5.8", "2.7", "3.9", "1.2", "Versicolor"],
  ["6.0", "2.7", "5.1", "1.6", "Versicolor"],
  ["5.4", "3.0", "4.5", "1.5", "Versicolor"],
  ["6.0", "3.4", "4.5", "1.6", "Versicolor"],
  ["6.7", "3.1", "4.7", "1.5", "Versicolor"],
  ["6.3", "2.3", "4.4", "1.3", "Versicolor"],
  ["5.6", "3.0", "4.1", "1.3", "Versicolor"],
  ["5.5", "2.5", "4.0", "1.3", "Versicolor"],
  ["5.5", "2.6", "4.4", "1.2", "Versicolor"],
  ["6.1", "3.0", "4.6", "1.4", "Versicolor"],
  ["5.8", "2.6", "4.0", "1.2", "Versicolor"],
  ["5.0", "2.3", "3.3", "1.0", "Versicolor"],
  ["5.6", "2.7", "4.2", "1.3", "Versicolor"],
  ["5.7", "3.0", "4.2", "1.2", "Versicolor"],
  ["5.7", "2.9", "4.2", "1.3", "Versicolor"],
  ["6.2", "2.9", "4.3", "1.3", "Versicolor"],
  ["5.1", "2.5", "3.0", "1.1", "Versicolor"],
  ["5.7", "2.8", "4.1", "1.3", "Versicolor"],
  ["6.3", "3.3", "6.0", "2.5", "Virginica"],
  ["5.8", "2.7", "5.1", "1.9", "Virginica"],
  ["7.1", "3.0", "5.9", "2.1", "Virginica"],
  ["6.3", "2.9", "5.6", "1.8", "Virginica"],
  ["6.5", "3.0", "5.8", "2.2", "Virginica"],
  ["7.6", "3.0", "6.6", "2.1", "Virginica"],
  ["4.9", "2.5", "4.5", "1.7", "Virginica"],
  ["7.3", "2.9", "6.3", "1.8", "Virginica"],
  ["6.7", "2.5", "5.8", "1.8", "Virginica"],
  ["7.2", "3.6", "6.1", "2.5", "Virginica"],
  ["6.5", "3.2", "5.1", "2.0", "Virginica"],
  ["6.4", "2.7", "5.3", "1.9", "Virginica"],
  ["6.8", "3.0", "5.5", "2.1", "Virginica"],
  ["5.7", "2.5", "5.0", "2.0", "Virginica"],
  ["5.8", "2.8", "5.1", "2.4", "Virginica"],
  ["6.4", "3.2", "5.3", "2.3", "Virginica"],
  ["6.5", "3.0", "5.5", "1.8", "Virginica"],
  ["7.7", "3.8", "6.7", "2.2", "Virginica"],
  ["7.7", "2.6", "6.9", "2.3", "Virginica"],
  ["6.0", "2.2", "5.0", "1.5", "Virginica"],
  ["6.9", "3.2", "5.7", "2.3", "Virginica"],
  ["5.6", "2.8", "4.9", "2.0", "Virginica"],
  ["7.7", "2.8", "6.7", "2.0", "Virginica"],
  ["6.3", "2.7", "4.9", "1.8", "Virginica"],
  ["6.7", "3.3", "5.7", "2.1", "Virginica"],
  ["7.2", "3.2", "6.0", "1.8", "Virginica"],
  ["6.2", "2.8", "4.8", "1.8", "Virginica"],
  ["6.1", "3.0", "4.9", "1.8", "Virginica"],
  ["6.4", "2.8", "5.6", "2.1", "Virginica"],
  ["7.2", "3.0", "5.8", "1.6", "Virginica"],
  ["7.4", "2.8", "6.1", "1.9", "Virginica"],
  ["7.9", "3.8", "6.4", "2.0", "Virginica"],
  ["6.4", "2.8", "5.6", "2.2", "Virginica"],
  ["6.3", "2.8", "5.1", "1.5", "Virginica"],
  ["6.1", "2.6", "5.6", "1.4", "Virginica"],
  ["7.7", "3.0", "6.1", "2.3", "Virginica"],
  ["6.3", "3.4", "5.6", "2.4", "Virginica"],
  ["6.4", "3.1", "5.5", "1.8", "Virginica"],
  ["6.0", "3.0", "4.8", "1.8", "Virginica"],
  ["6.9", "3.1", "5.4", "2.1", "Virginica"],
  ["6.7", "3.1", "5.6", "2.4", "Virginica"],
  ["6.9", "3.1", "5.1", "2.3", "Virginica"],
  ["5.8", "2.7", "5.1", "1.9", "Virginica"],
  ["6.8", "3.2", "5.9", "2.3", "Virginica"],
  ["6.7", "3.3", "5.7", "2.5", "Virginica"],
  ["6.7", "3.0", "5.2", "2.3", "Virginica"],
  ["6.3", "2.5", "5.0", "1.9", "Virginica"],
  ["6.5", "3.0", "5.2", "2.0", "Virginica"],
  ["6.2", "3.4", "5.4", "2.3", "Virginica"],
  ["5.9", "3.0", "5.1", "1.8", "Virginica"],
];
export const samples = (() => {
  let seed = 671;
  const rnd = () =>
      (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
    int = (n) => Math.floor(rnd() * n),
    pick = (a) => a[int(a.length)];
  const airports = [
    "LHR CDG AMS FRA MAD IST BCN FCO MUC ZRH VIE BRU DUB ATH OSL CPH WAW LIS MXP PRG",
    "JFK ORD ATL LAX DFW MIA SEA SFO YYZ DEN IAH MEX BOS EWR DTW CLT LAS YVR PHX MSP",
    "HND SIN HKG ICN BKK BOM DEL KIX NRT TPE MNL DPS PVG CAN KUL HAN CGK PEK SGN CTU",
    "JNB CAI ADD NBO CMN LOS CPT ACC ALG TUN DAR DSS KGL EBB MRU RAK ABV LUN",
  ].map((s) => s.split(" "));
  const map = new Map(airports.flatMap((a, g) => a.map((k) => [k, g])));
  const regions = ["Europe", "N. America", "Asia", "Africa"];
  const unique = new Set(),
    links = [];
  function push(a, b) {
    const id = [a, b].sort().join(":");
    if (a !== b && !unique.has(id)) {
      unique.add(id);
      links.push([a, b]);
    }
  }
  for (const a of airports) {
    const start = links.length;
    for (let j = 1; j < a.length; j++) push(a[j], a[int(Math.min(j, 4))]);
    while (links.length - start < 39)
      push(a[int(rnd() < 0.65 ? 5 : a.length)], pick(a));
  }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < i; j++)
      for (let h = 0; h < 2; h++)
        push(airports[i][h], airports[j][(i + h) % 3]);
  const routes = links.map(([a, b]) => [
    a,
    b,
    map.get(a) === map.get(b) ? 240 + int(2750) : 3350 + int(7850),
  ]);
  const airlines = [
    "Skyline Air",
    "Meridian",
    "Northstar",
    "Atlas Jet",
    "AeroVista",
    "Bluewing",
  ];
  const curve = [
    130, 157, 148, 184, 205, 170, 189, 159, 197, 215, 254, 248, 191, 223, 202,
    248, 274, 229, 242, 219, 252, 291, 314, 279, 282, 340, 386, 352, 312, 347,
    315, 283, 227, 254, 233, 280, 269, 207, 184, 212, 256, 245, 224, 273, 319,
    286, 323, 304, 273, 311, 345, 388,
  ];
  const rows = [],
    sum = curve.reduce((a, b) => a + b);
  let quota = 0;
  for (let i = 0; i < 52; i++) {
    quota += (curve[i] * 12480) / sum;
    const end = Math.round(quota);
    for (; rows.length < end;) {
      const [a, b, km] = pick(routes),
        [src, dst] = rnd() > 0.5 ? [a, b] : [b, a],
        carrier = pick(airlines);
      const day = new Date(Date.UTC(2025, 0, 1 + 7 * i + int(i === 51 ? 8 : 7)))
        .toISOString()
        .slice(0, 10);
      const late =
          rnd() <
          0.26 + 0.055 * Math.cos(i / 2) + (i > 24 && i < 32 ? 0.09 : 0),
        delay = late ? 15 + Math.floor(-Math.log(1 - rnd()) * 22) : int(24) - 9;
      const duration = Math.round(25 + km / (11 + rnd() * 3) + rnd() * 15),
        fare = Math.round(
          (35 + km * 0.07) * (0.64 + rnd() * 0.98) + rnd() * 40,
        );
      rows.push([
        day,
        src,
        dst,
        regions[map.get(src)],
        carrier,
        km,
        duration,
        delay,
        fare,
        late ? "Delayed" : "On time",
      ]);
    }
  }
  rows.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
  for (let i = 0; i < 182; i++)
    rows[i * 68 + int(68)][i % 5 === 0 ? 7 : 8] = "";
  const papers = [],
    groups = ["Vision", "Robotics", "Learning", "Language"];
  for (let i = 0; i < 4; i++) {
    const name = (j) => groups[i] + " " + (j + 1);
    for (let k = 1; k < 14; k++) {
      papers.push([name(k), name(int(Math.min(4, k))), groups[i], int(20) + 1]);
      if (k > 3)
        papers.push([name(k), name(int(k - 2) + 2), groups[i], int(7) + 1]);
    }
    papers.push([name(0), groups[(i + 1) % 4] + " 2", groups[i], int(5) + 1]);
  }
  const netRows = [
    ...new Map(papers.map((r) => [r[0] + "|" + r[1], r])).values(),
  ];
  return [
    {
      id: "flights",
      name: "Global Flights",
      file: "global_flights.csv",
      headers: [
        "Date",
        "Origin",
        "Destination",
        "Region",
        "Airline",
        "Distance (km)",
        "Duration (min)",
        "Delay (min)",
        "Fare (USD)",
        "Status",
      ],
      rows,
      graph: true,
      pair: [1, 2],
      map,
      regions,
      info: "Simulated flight records for 2025. Regions refer to the origin airport. Fares, routes and timings are illustrative.",
    },
    {
      id: "iris",
      name: "Iris Flowers",
      file: "iris_flowers.csv",
      headers: [
        "Sepal length",
        "Sepal width",
        "Petal length",
        "Petal width",
        "Species",
      ],
      rows: iris,
      info: "Iris flower measurements in centimeters. Fisher’s Iris dataset (1936), from the corrected scikit-learn sample.",
    },
    {
      id: "research",
      name: "Research Network",
      file: "research_network.csv",
      headers: ["Source", "Target", "Field", "Shared papers"],
      rows: netRows,
      graph: true,
      pair: [0, 1],
      map: new Map(
        groups.flatMap((f, g) =>
          Array.from({ length: 14 }, (_, i) => [f + " " + (i + 1), g]),
        ),
      ),
      regions: groups,
      info: "Synthetic collaborations between 56 research groups. Shared papers counts joint publications per pair.",
    },
  ];
})();
