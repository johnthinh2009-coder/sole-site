import { useId } from "react";


/** A vector wax seal with the existing Ś monogram and optional press motion. */
export function WaxSeal({
  tilt = 0,
  pressing = false,
  size,
  className = "",
  testId,
}: {
  tilt?: number;
  pressing?: boolean;
  /** CSS width of the seal; by default it fills its box */
  size?: string;
  sizes?: string;
  className?: string;
  testId?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <span
      className={`wax ${pressing ? "wax--press" : ""} ${className}`.trim()}
      style={{ ["--tilt" as string]: `${tilt}deg`, ...(size ? { width: size } : {}) }}
      data-testid={testId}
      data-seal=""
    >
      <span className="wax-shadow" aria-hidden="true" />
      <svg className="wax-letter" viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8e2536" />
            <stop offset="1" stopColor="#5e1020" />
          </linearGradient>
          <filter id={`${id}-f`} x="-10%" y="-10%" width="120%" height="120%">
            <feOffset in="SourceAlpha" dx="1.1" dy="1.3" result="down" />
            <feFlood floodColor="#1c0408" floodOpacity="0.7" />
            <feComposite in2="down" operator="in" result="shade" />
            <feOffset in="SourceAlpha" dx="-0.8" dy="-0.9" result="up" />
            <feFlood floodColor="#ffd6dc" floodOpacity="0.42" />
            <feComposite in2="up" operator="in" result="light" />
            <feMerge>
              <feMergeNode in="shade" />
              <feMergeNode in="light" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d="M49 5c12-3 19 2 26 9 9 4 19 10 18 21 8 13 3 23-3 32-2 17-19 26-31 27-12 5-27-1-35-6-10-4-13-12-17-23C2 54 3 45 8 36c1-10 8-18 18-22 7-8 16-10 23-9Z" fill={`url(#${id}-g)`} stroke="#63192a" strokeWidth="2" />
        <circle cx="50" cy="50" r="34" fill="none" stroke="#b46468" strokeOpacity=".65" strokeWidth="1.6" />
        <circle cx="50" cy="50" r="31" fill="none" stroke="#4c1523" strokeOpacity=".65" />
        <text x="50" y="68" textAnchor="middle" fontSize="54" fill="#832c3e" filter={`url(#${id}-f)`}>
          Ś
        </text>
      </svg>
    </span>
  );
}
