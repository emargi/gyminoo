import "./Logo.css";

interface Props {
  size?: number;
  withWordmark?: boolean;
  className?: string;
}

/** The mark from the brand file, redrawn inline so it can take
 *  the page's own gradients and stay crisp at any size. */
export default function Logo({ size = 32, withWordmark = false, className }: Props) {
  return (
    <span className={`logo ${className ?? ""}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 512 512"
        role="img"
        aria-label="جیمینو"
        className="logo__mark"
      >
        <defs>
          <linearGradient id="lg-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2A2470" />
            <stop offset="0.55" stopColor="#14305E" />
            <stop offset="1" stopColor="#0B1B3A" />
          </linearGradient>
          <linearGradient id="lg-glass" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.62" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0.18" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.32" />
          </linearGradient>
          <linearGradient id="lg-edge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.25" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id="lg-sheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <filter id="lg-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="42" />
          </filter>
          <filter id="lg-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <clipPath id="lg-clip">
            <rect width="512" height="512" rx="116" />
          </clipPath>
        </defs>

        <g clipPath="url(#lg-clip)">
          <rect width="512" height="512" fill="url(#lg-bg)" />
          <g filter="url(#lg-blur)">
            <circle cx="130" cy="400" r="130" fill="#FF7A45" opacity="0.9" />
            <circle cx="400" cy="120" r="120" fill="#2FD08A" opacity="0.85" />
            <circle cx="400" cy="420" r="90" fill="#7C5CFF" opacity="0.7" />
          </g>

          <g transform="rotate(-35 256 256)">
            <rect
              x="150"
              y="238"
              width="212"
              height="36"
              rx="18"
              fill="url(#lg-glass)"
              stroke="url(#lg-edge)"
              strokeWidth="2.5"
            />
            <rect
              x="116"
              y="164"
              width="56"
              height="184"
              rx="28"
              fill="url(#lg-glass)"
              stroke="url(#lg-edge)"
              strokeWidth="2.5"
            />
            <rect
              x="340"
              y="164"
              width="56"
              height="184"
              rx="28"
              fill="url(#lg-glass)"
              stroke="url(#lg-edge)"
              strokeWidth="2.5"
            />
            <rect
              x="78"
              y="198"
              width="44"
              height="116"
              rx="22"
              fill="url(#lg-glass)"
              stroke="url(#lg-edge)"
              strokeWidth="2.5"
            />
            <rect
              x="390"
              y="198"
              width="44"
              height="116"
              rx="22"
              fill="url(#lg-glass)"
              stroke="url(#lg-edge)"
              strokeWidth="2.5"
            />
            <g fill="#fff" opacity="0.75" filter="url(#lg-soft)">
              <rect x="126" y="178" width="12" height="70" rx="6" />
              <rect x="350" y="178" width="12" height="70" rx="6" />
              <rect x="86" y="212" width="9" height="40" rx="4.5" />
              <rect x="398" y="212" width="9" height="40" rx="4.5" />
              <rect x="176" y="244" width="110" height="8" rx="4" />
            </g>
          </g>

          <path
            d="M0 0H512V150C400 200 112 200 0 150Z"
            fill="url(#lg-sheen)"
            opacity="0.55"
          />
        </g>
        <rect
          x="2"
          y="2"
          width="508"
          height="508"
          rx="114"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.28"
          strokeWidth="3"
        />
      </svg>
      {withWordmark && <span className="logo__word">جیمینو</span>}
    </span>
  );
}
