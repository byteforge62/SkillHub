/**
 * Custom artwork for the My learning page. Shapes use `currentColor` so the
 * theme tokens drive the color.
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

/** Large branching leaves — quiet decoration in the banner and empty states. */
export const BranchBloomArt = ({ className }) => (
  <svg
    viewBox="0 0 240 240"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M26 222C34 152 74 88 150 36"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.85"
    />
    <path
      d="M62 168c22 4 42-4 54-24 4-8 4-16 2-24-20 2-38 12-48 28-4 7-7 14-8 20Z"
      fill="currentColor"
      fillOpacity="0.18"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M104 112c26 2 46-8 58-30 4-8 4-16 1-24-22 4-40 16-50 34-4 7-8 14-9 20Z"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M92 204c-4-26-20-46-44-56-10-4-20-4-30 0 8 24 26 42 52 50 8 3 15 5 22 6Z"
      fill="currentColor"
      fillOpacity="0.12"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="176" cy="58" r="4" fill="currentColor" opacity="0.35" />
    <circle cx="196" cy="92" r="2.5" fill="currentColor" opacity="0.3" />
    <circle cx="142" cy="20" r="2.5" fill="currentColor" opacity="0.3" />
  </svg>
);

/** Circular completion ring used on course cards. */
export const CompletionRing = ({ value = 0, size = 48, strokeWidth = 4 }) => {
  const clamped = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className="shrink-0"
      role="img"
      aria-label={`${clamped}% complete`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--color-sage)"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - clamped / 100)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size * 0.25}
        fontWeight="600"
        fill="var(--color-text-primary)"
      >
        {clamped}%
      </text>
    </svg>
  );
};

export default LeafMark;
