export default function DecoCorners() {
  return (
    <>
      <svg
        className="deco-corner deco-corner-tl"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden
      >
        <path
          d="M10 110 L10 30 L30 10 L110 10"
          stroke="currentColor"
          strokeWidth="0.5"
        />
        <path
          d="M10 80 L50 80 L50 40"
          stroke="currentColor"
          strokeWidth="0.5"
        />
        <rect x="48" y="38" width="4" height="4" fill="currentColor" transform="rotate(45 50 40)" />
      </svg>
      <svg
        className="deco-corner deco-corner-tr"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden
      >
        <path
          d="M10 10 L90 10 L110 30 L110 110"
          stroke="currentColor"
          strokeWidth="0.5"
        />
        <path
          d="M70 10 L70 50 L110 50"
          stroke="currentColor"
          strokeWidth="0.5"
        />
        <rect x="68" y="48" width="4" height="4" fill="currentColor" transform="rotate(45 70 50)" />
      </svg>
      <svg
        className="deco-corner deco-corner-bl"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden
      >
        <path
          d="M110 10 L110 90 L90 110 L10 110"
          stroke="currentColor"
          strokeWidth="0.5"
        />
        <path
          d="M50 110 L50 70 L10 70"
          stroke="currentColor"
          strokeWidth="0.5"
        />
        <rect x="48" y="68" width="4" height="4" fill="currentColor" transform="rotate(45 50 70)" />
      </svg>
      <svg
        className="deco-corner deco-corner-br"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden
      >
        <path
          d="M110 110 L110 30 L90 10 L10 10"
          stroke="currentColor"
          strokeWidth="0.5"
        />
        <path
          d="M70 110 L70 70 L110 70"
          stroke="currentColor"
          strokeWidth="0.5"
        />
        <rect x="68" y="68" width="4" height="4" fill="currentColor" transform="rotate(45 70 70)" />
      </svg>
    </>
  );
}
