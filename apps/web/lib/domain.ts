export type Cell = number | string;
export type Row = Cell[];
export type Kind = "numeric" | "date" | "categorical" | "boolean" | "text";
export interface Dataset {
  id: string;
  name: string;
  file: string;
  headers: string[];
  rows: Row[];
  graph?: boolean;
  map?: Map<string, number>;
  regions?: string[];
  info?: string;
  pair?: number[];
}
export interface Field {
  name: string;
  index: number;
  count: number;
  type: Kind;
  unique: number;
  missing: number;
  valid: number;
  invalid: number;
  min: Cell | null;
  max: Cell | null;
  mean: number | null;
  sd: number | null;
  median: number | null;
  q1: number | null;
  q3: number | null;
  freq: [string, number][];
}
export interface Vertex {
  id: string;
  degree: number;
  frequency: number;
  neighbors: string[];
  visible: boolean;
}
export interface Graph {
  nodes: Vertex[];
  edges: { source: string; target: string; count: number }[];
  displayed: number;
  visibleEdges: number;
  components: number;
  density: number;
  skipped: number;
}
export const fmt = (value: unknown, digits = 3) =>
  value == null
    ? "—"
    : typeof value === "number"
      ? value.toLocaleString("en-US", { maximumFractionDigits: digits })
      : String(value);
