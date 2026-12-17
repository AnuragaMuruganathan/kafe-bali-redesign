/** The four KAFE logo glyphs, traced 1:1 from the original logo artwork (400 unit tile). */
export const GLYPHS = [
  ["M131 130V270", "M271 130L201 200L271 270"],
  ["M130 270L200 130L270 270"],
  ["M133 118V268", "M193 117H284", "M193 187H284"],
  ["M145 130H252", "M145 200H252", "M145 270H252"],
];

export default function Letter({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 400 400" aria-hidden="true" className="glyph">
      {GLYPHS[i % 4].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
