/**
 * Custom artwork for the Creator studio. Shapes use `currentColor`, so the
 * theme tokens set the color.
 */

/** Small brand leaf used beside headings. */
export const LeafMark = ({ className, size = 14 }) => (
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

/** Pen, page and sprouting leaf — quiet decoration in the studio header. */
export const StudioDeskArt = ({ className }) => (
  <svg
    viewBox="0 0 240 220"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M58 48h124a10 10 0 0 1 10 10v128a10 10 0 0 1-10 10H58a10 10 0 0 1-10-10V58a10 10 0 0 1 10-10Z"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M70 84h72M70 106h96M70 128h88M70 150h60"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      opacity="0.75"
    />
    <path
      d="M168 34c16 2 28 12 34 28-16 0-30-8-38-24"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M150 74 190 34l14 14-40 40-20 6 6-20Z"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="198" cy="48" r="2.5" fill="currentColor" opacity="0.35" />
    <circle cx="36" cy="60" r="3" fill="currentColor" opacity="0.25" />
    <circle cx="214" cy="170" r="3" fill="currentColor" opacity="0.25" />
  </svg>
);

/** Large outlined leaf used as a quiet corner background in dark cards. */
export const StudioSprigArt = ({ className }) => (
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

/** Concentric arcs and specks — corner background for studio stat tiles. */
export const StudioArcArt = ({ className }) => (
  <svg
    viewBox="0 0 160 160"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="120" cy="120" r="66" stroke="currentColor" strokeWidth="1.6" />
    <circle
      cx="120"
      cy="120"
      r="46"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeDasharray="5 7"
      opacity="0.8"
    />
    <circle cx="120" cy="120" r="27" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="120" cy="120" r="7" fill="currentColor" fillOpacity="0.55" />
    <path
      d="M10 100c24-10 38-28 48-54"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.7"
    />
    <circle cx="28" cy="42" r="3" fill="currentColor" opacity="0.5" />
    <circle cx="58" cy="24" r="2" fill="currentColor" opacity="0.4" />
  </svg>
);

/** Ruled page lines and margin rule — page-like SVG background for panels. */
export const StudioPageLinesArt = ({ className }) => (
  <svg
    viewBox="0 0 240 140"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
    preserveAspectRatio="none"
  >
    <path
      d="M36 18v108"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeDasharray="4 6"
      opacity="0.8"
    />
    <path
      d="M54 34h150M54 58h126M54 82h156M54 106h96"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.7"
    />
    <circle cx="214" cy="26" r="12" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
  </svg>
);

export default LeafMark;
