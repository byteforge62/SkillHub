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

export default LeafMark;
