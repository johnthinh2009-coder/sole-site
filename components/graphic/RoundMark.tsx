/** ŚOLE's round brand mark: a double ring with the Ś, and COFFEE HOUSE & BAR round the edge. Drawn in code. */
export function RoundMark({ className = "", size = 64 }: { className?: string; size?: number }) {
  return (
    <svg className={`round-mark ${className}`.trim()} viewBox="0 0 100 100" width={size} height={size} role="img" aria-label="ŚOLE">
      <defs>
        <path id="round-mark-ring" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0" />
      </defs>
      <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <text fontFamily="var(--font-sans)" fontSize="8.2" fontWeight="500" letterSpacing="2.6" fill="currentColor">
        <textPath href="#round-mark-ring" startOffset="2%">
          COFFEE HOUSE &amp; BAR · ST CLAIR ·
        </textPath>
      </text>
      <text x="50" y="62" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="600" fontSize="34" fill="currentColor">
        Ś
      </text>
    </svg>
  );
}
