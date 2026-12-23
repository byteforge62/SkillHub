/**
 * Custom artwork for the Resources library. Shapes use `currentColor`, so the
 * theme tokens set the color on light and dark cards.
 */

/** Small brand leaf used beside headings. */
export const ResourceLeaf = ({ className, size = 14 }) => (
  <svg
    viewBox="0 0 16 16"
    width={size}
    height={size}
    fill="none"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M2 14C2 7.4 7.4 2 14 2c0 6.6-5.4 12-12 12Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <path
      d="M3 13C6 10 8.4 7.6 11 5"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.7"
    />
  </svg>
);

/** Book shelf with spines, a leaning book and a leaf — hero background. */
export const LibraryShelfArt = ({ className }) => (
  <svg
    viewBox="0 0 280 220"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M28 190h224M40 198h200"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <rect
      x="44"
      y="84"
      width="24"
      height="106"
      rx="3"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <rect
      x="74"
      y="104"
      width="28"
      height="86"
      rx="3"
      fill="currentColor"
      fillOpacity="0.08"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <rect
      x="108"
      y="66"
      width="22"
      height="124"
      rx="3"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path
      d="M56 108h0M88 128h0M119 92h0"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.7"
    />
    <rect
      x="136"
      y="96"
      width="30"
      height="94"
      rx="3"
      fill="currentColor"
      fillOpacity="0.08"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path
      d="M176 190l18-112 24 4-18 112z"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M208 58c16 2 28 12 34 28-16 0-30-8-38-24"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M206 62c-14-2-24-12-26-28 14 2 24 12 26 28Z"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
      opacity="0.85"
    />
    <circle cx="246" cy="120" r="3" fill="currentColor" opacity="0.35" />
    <circle cx="30" cy="72" r="2.5" fill="currentColor" opacity="0.3" />
    <circle cx="258" cy="168" r="2.5" fill="currentColor" opacity="0.3" />
  </svg>
);

/** Linked orbit arcs — corner background for dark resource cards. */
export const LinkOrbitArt = ({ className }) => (
  <svg
    viewBox="0 0 160 160"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <circle
      cx="80"
      cy="80"
      r="56"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray="4 8"
    />
    <ellipse
      cx="80"
      cy="80"
      rx="70"
      ry="30"
      transform="rotate(-24 80 80)"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <circle cx="80" cy="80" r="24" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="80" cy="80" r="6" fill="currentColor" fillOpacity="0.55" />
    <circle cx="130" cy="44" r="4" fill="currentColor" opacity="0.5" />
    <circle cx="28" cy="114" r="3" fill="currentColor" opacity="0.4" />
    <circle cx="120" cy="132" r="2.5" fill="currentColor" opacity="0.35" />
  </svg>
);

/** Large outlined leaf used as a quiet corner background. */
export const ResourceSprigArt = ({ className }) => (
  <svg
    viewBox="0 0 200 200"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M18 182C18 88 88 18 182 18c0 94-70 164-164 164Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M22 178C64 136 102 98 158 46"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M70 130c14 2 26-2 34-12M100 100c16 1 28-4 36-14M130 70c14 1 25-3 32-12"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.8"
    />
  </svg>
);

export default ResourceLeaf;
