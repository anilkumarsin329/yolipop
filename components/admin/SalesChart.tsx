"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { compactMoney, formatDate, formatDay } from "@/lib/admin/format";
import { formatPrice } from "@/lib/utils";

export interface DayPoint {
  day: number;
  revenue: number;
  orders: number;
}

const H = 260;
const pad = { top: 16, right: 14, bottom: 30, left: 46 };

function niceStep(max: number) {
  const rough = max / 4;
  const unit = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 2.5, 5, 10].map((m) => m * unit).find((s) => s >= rough)!;
}

/** Daily revenue. Pointer or arrow keys move the crosshair; a table holds the same numbers. */
export function SalesChart({ points }: { points: DayPoint[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);

  const { x, y, ticks, line } = useMemo(() => {
    const max = Math.max(1000, ...points.map((p) => p.revenue));
    const step = niceStep(max);
    const top = Math.ceil(max / step) * step;
    const x = (i: number) => pad.left + (i / (points.length - 1)) * (width - pad.left - pad.right);
    const y = (v: number) => pad.top + (1 - v / top) * (H - pad.top - pad.bottom);
    return { x, y, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step), line: points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.revenue).toFixed(1)}`).join("") };
  }, [points, width]);

  const last = points.length - 1;
  const shown = at === null ? null : Math.min(at, last);
  const every = Math.ceil(points.length / Math.max(2, Math.floor(width / 85)));
  const floor = H - pad.bottom;

  return (
    <div ref={box} className="relative" style={{ minHeight: H }}>
      {width > 0 && (
        <svg
          width={width}
          height={H}
          role="group"
          tabIndex={0}
          aria-label="Revenue per day. Use the left and right arrow keys to read each day."
          className="block touch-pan-y rounded-xl"
          onPointerMove={(e) => {
            const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
            setAt(Math.max(0, Math.min(last, Math.round(((px - pad.left) / (width - pad.left - pad.right)) * last))));
          }}
          onPointerLeave={() => setAt(null)}
          onBlur={() => setAt(null)}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && setAt(last)}
          onKeyDown={(e) => {
            const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (!move) return;
            e.preventDefault();
            setAt(Math.max(0, Math.min(last, (shown ?? last) + move)));
          }}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} stroke="#ebe5f2" />
              <text x={pad.left - 10} y={y(t) + 4} textAnchor="end" className="fill-plum/75 text-xs tabular-nums">
                {compactMoney(t)}
              </text>
            </g>
          ))}
          {points.map((p, i) =>
            (last - i) % every === 0 ? (
              <text key={p.day} x={x(i)} y={H - 8} textAnchor={i === last ? "end" : "middle"} className="fill-plum/75 text-xs">
                {formatDay(p.day)}
              </text>
            ) : null,
          )}
          <path d={`${line}L${x(last)} ${floor}L${x(0)} ${floor}Z`} fill="#7025cb" opacity={0.1} />
          <path d={line} fill="none" stroke="#7025cb" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {shown !== null && <line x1={x(shown)} x2={x(shown)} y1={pad.top} y2={floor} stroke="#32105c" opacity={0.35} />}
          <circle cx={x(shown ?? last)} cy={y(points[shown ?? last].revenue)} r={5} fill="#7025cb" stroke="#fff" strokeWidth={2} />
        </svg>
      )}
      {shown !== null && (
        <div role="status" className="pointer-events-none absolute top-2 z-10 rounded-2xl bg-plum px-4 py-2.5 text-cream" style={x(shown) > width / 2 ? { right: width - x(shown) + 12 } : { left: x(shown) + 12 }}>
          <p className="title text-xl">{formatPrice(points[shown].revenue)}</p>
          <p className="text-sm whitespace-nowrap">
            {formatDate(points[shown].day)}
            {shown === last && ", so far"}
          </p>
          <p className="text-sm">{points[shown].orders} orders</p>
        </div>
      )}
    </div>
  );
}
