"use client";
import { useEffect, useRef } from "react";
import { plotBar, plotScatter, plotTime, palette, hideTip } from "../lib/plots";
import Net from "../lib/network.mjs";
import { icons } from "../lib/icons";
import type { Graph, Row, Field, Vertex } from "../lib/domain";

export function Icon({
  name,
  size = 18,
}: {
  name: keyof typeof icons;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}

export function Plot({
  rows,
  x,
  y,
  period,
  flights,
  group,
}: {
  rows: Row[];
  x: Field;
  y?: Field;
  period: string;
  flights: boolean;
  group?: Field;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const paint = () => {
      if (!el.clientWidth || !el.clientHeight) return;
      if (x.type === "date") plotTime(el, rows, x, period, flights);
      else if (y) plotScatter(el, rows, x, y, group);
      else plotBar(el, rows, x, x.type === "numeric", 15);
    };
    const ro = new ResizeObserver(paint);
    ro.observe(el);
    return () => {
      ro.disconnect();
      el.replaceChildren();
      el.onpointermove = el.onpointerleave = null;
      hideTip();
    };
  }, [rows, x, y, period, flights, group]);
  const labels = flights
    ? ["Total flights", "On time"]
    : y && group
      ? group.freq.slice(0, 6).map((f) => f[0])
      : [];
  return (
    <>
      <div className="sub">
        {labels.length ? (
          <div className="legend">
            {labels.map((label, i) => (
              <span key={label}>
                <i style={{ background: palette[i] }} />
                {label}
              </span>
            ))}
          </div>
        ) : y ? (
          "X · " + x.name + "   /   Y · " + y.name
        ) : x.type === "date" ? (
          "Records by " + x.name
        ) : (
          "Frequencies · " + x.name
        )}
      </div>
      <div id="plot" ref={ref} />
    </>
  );
}

export function Network({
  graph,
  compact,
  onSelect,
  active,
  regions,
}: {
  graph: Graph;
  compact: boolean;
  onSelect: (node: Vertex) => void;
  active: string | null;
  regions?: string[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const api = useRef<ReturnType<typeof Net.draw> | null>(null);
  useEffect(() => {
    const handle = Net.draw(ref.current!, graph, {
      compact,
      onSelect,
      labels: true,
    });
    api.current = handle;
    return () => {
      handle.destroy();
      api.current = null;
    };
  }, [graph, compact, onSelect]);
  useEffect(() => {
    api.current?.select(active);
  }, [active, graph, compact, onSelect]);
  return (
    <>
      <div id="net" ref={ref} />
      {!compact && (
        <div className="zoom">
          <button
            className="ib"
            aria-label="Zoom in"
            onClick={() => api.current?.zoom(1.3)}
          >
            <Icon name="plus" />
          </button>
          <button
            className="ib"
            aria-label="Zoom out"
            onClick={() => api.current?.zoom(1 / 1.3)}
          >
            <Icon name="minus" />
          </button>
          <button
            className="ib"
            aria-label="Reset view"
            onClick={() => api.current?.reset()}
          >
            <Icon name="reset" />
          </button>
        </div>
      )}
      {regions && (
        <div className="legend">
          {regions.map((s, i) => (
            <span key={s}>
              <i style={{ background: Net.colors[i] }} />
              {s}
            </span>
          ))}
        </div>
      )}
    </>
  );
}
