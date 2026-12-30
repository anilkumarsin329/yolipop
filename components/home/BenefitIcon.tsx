/** Hand-drawn icon set for the four brand benefits. */
const art = {
  fiber: (
    <>
      <path d="M32 58V24" />
      <path d="M32 26c-9-1-14-7-14-16 9 0 14 6 14 16zM32 26c9-1 14-7 14-16-9 0-14 6-14 16z" className="fill-lime" />
      <path d="M32 42c-9-1-14-6-15-14 9 0 15 5 15 14zM32 42c9-1 14-6 15-14-9 0-15 5-15 14z" className="fill-lime" />
    </>
  ),
  sugar: (
    <>
      <path d="M13 26 32 17l19 9v20L32 55 13 46z" className="fill-bubble" />
      <path d="m13 26 19 9 19-9M32 35v20" />
      <path d="M32 3v7m-4-3 4 4 4-4" />
    </>
  ),
  gut: (
    <>
      <path d="M32 56S8 43 8 25c0-8 6-14 13-14 5 0 9 3 11 7 2-4 6-7 11-7 7 0 13 6 13 14 0 18-24 31-24 31z" className="fill-mango" />
      <path d="M23 31c3 6 15 6 18 0" />
      <path d="M24 24h.01M40 24h.01" strokeWidth="6" />
    </>
  ),
  fizz: (
    <>
      <path d="M17 18h30l-4 38H21z" className="fill-lilac" />
      <path d="M19 31c5-4 8 3 13 0s8-3 13 0" />
      <path d="M36 18 41 5h8" />
      <circle cx="28" cy="43" r="2.6" className="fill-cream" />
      <circle cx="37" cy="47" r="2" className="fill-cream" />
    </>
  ),
};

export function BenefitIcon({ name }: { name: keyof typeof art }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" className="size-full fill-none stroke-plum" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
      {art[name]}
    </svg>
  );
}
