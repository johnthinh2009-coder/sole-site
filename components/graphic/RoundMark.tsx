/** The official wordmark in the existing badge footprint. */
export function RoundMark({ className = "", size = 64 }: { className?: string; size?: number }) {
  return (
    <svg className={`round-mark ${className}`.trim()} viewBox="0 0 100 100" width={size} height={size} role="img" aria-label="ŚOLE Coffee House &amp; Bar">
      <image href="/brand/sole-official.png" width="100" height="100" />
    </svg>
  );
}
