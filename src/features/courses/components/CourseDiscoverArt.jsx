/**
 * Custom artwork for the course library. Shapes use `currentColor`, so the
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

/** Open book with sprouting leaves — quiet decoration in the discover header. */
export const ShelfArt = ({ className }) => (
  <svg
    viewBox="0 0 260 220"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M130 96c-18-12-44-16-74-12v84c30-4 56 0 74 12 18-12 44-16 74-12V84c-30-4-56 0-74 12Z"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M130 96v84"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M72 116c14-2 27-1 39 6M72 134c14-2 27-1 39 6M188 116c-14-2-27-1-39 6M188 134c-14-2-27-1-39 6"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.7"
    />
    <path
      d="M130 92c-4-26-20-44-46-52 2 26 16 44 38 56"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M133 92c6-24 24-38 48-42-6 24-22 38-44 46"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M131 90c0-28 2-46 18-62"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="48" cy="52" r="3" fill="currentColor" opacity="0.3" />
    <circle cx="214" cy="46" r="2.5" fill="currentColor" opacity="0.3" />
    <circle cx="232" cy="136" r="2" fill="currentColor" opacity="0.25" />
  </svg>
);

/** Filled star glyph for course ratings. */
export const StarIcon = ({ className, size = 12 }) => (
  <svg
    viewBox="0 0 20 20"
    width={size}
    height={size}
    fill="currentColor"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.7L10 14.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8L10 1.8Z" />
  </svg>
);

export default LeafMark;
