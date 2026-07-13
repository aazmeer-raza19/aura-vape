export default function LoaderIcon() {
  return (
    <svg
      className="loader-icon"
      viewBox="0 0 80 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id="loaderGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f0dfa0" />
          <stop offset="50%" stopColor="#c4a052" />
          <stop offset="100%" stopColor="#8b7332" />
        </linearGradient>
      </defs>

      {/* Smoke wisps */}
      <path
        className="loader-smoke loader-smoke-1"
        d="M38 8 C34 2, 28 0, 26 6 C24 12, 30 14, 32 8"
        stroke="url(#loaderGold)"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />
      <path
        className="loader-smoke loader-smoke-2"
        d="M42 4 C46 -2, 52 0, 50 8 C48 16, 42 12, 44 6"
        stroke="url(#loaderGold)"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.5"
      />
      <path
        className="loader-smoke loader-smoke-3"
        d="M40 14 C36 20, 40 26, 44 20 C48 14, 44 10, 40 14"
        stroke="url(#loaderGold)"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
        opacity="0.4"
      />

      {/* Vape body */}
      <rect
        x="30"
        y="32"
        width="20"
        height="52"
        rx="4"
        fill="url(#loaderGold)"
      />
      <rect x="33" y="38" width="14" height="10" rx="2" fill="#1a1a1a" />
      <rect x="34" y="56" width="12" height="3" rx="1" fill="#8b7332" opacity="0.6" />
      <rect x="34" y="62" width="12" height="3" rx="1" fill="#8b7332" opacity="0.4" />

      {/* Mouthpiece */}
      <rect x="35" y="26" width="10" height="8" rx="3" fill="url(#loaderGold)" />

      {/* Tip glow */}
      <circle cx="40" cy="30" r="2" fill="#f0dfa0" className="loader-tip-glow" />
    </svg>
  );
}
