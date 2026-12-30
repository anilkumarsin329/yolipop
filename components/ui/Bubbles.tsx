/** Decorative CSS bubbles. Positions are fixed so server and client agree. */
export function Bubbles({ count = 12, rise = "-70vh" }: { count?: number; rise?: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden [content-visibility:auto]">
      {Array.from({ length: count }, (_, i) => {
        const size = 12 + ((i * 37) % 52);
        return (
          <span
            key={i}
            className="bubble"
            style={{ left: `${(i * 61 + 7) % 100}%`, bottom: `${((i * 29) % 40) - 20}%`, width: size, height: size, "--d": `${10 + ((i * 7) % 9)}s`, "--w": `${-((i * 3.7) % 14)}s`, "--rise": rise } as React.CSSProperties}
          />
        );
      })}
    </div>
  );
}
