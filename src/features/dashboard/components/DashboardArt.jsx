/**
 * Custom dashboard artwork. Every shape uses `currentColor`, so it takes the
 * emerald-and-warm-stock palette from the surrounding theme tokens.
 */

/** Small brand leaf, used beside headings and in empty states. */
export const LeafGlyph = ({ className, size = 14 }) => (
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

/** Large outlined leaf used as quiet corner decoration inside panels. */
export const SprigArt = ({ className }) => (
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

/** Circular progress ring with the percentage in the middle. */
export const ProgressRing = ({
  value = 0,
  size = 54,
  strokeWidth = 4,
  trackColor = "var(--color-sage)",
  barColor = "var(--color-primary)",
  textColor = "var(--color-text-primary)",
}) => {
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
        stroke={trackColor}
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={barColor}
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
        fontSize={size * 0.24}
        fontWeight="600"
        fill={textColor}
      >
        {clamped}%
      </text>
    </svg>
  );
};

/** Ring with the weekly goal hours in the middle and a small "h" unit. */
export const GoalRing = ({
  hours = 0,
  size = 56,
  strokeWidth = 4,
  trackColor = "var(--color-sage)",
  barColor = "var(--color-primary)",
  textColor = "var(--color-text-primary)",
  labelColor = "var(--color-text-muted)",
}) => {
  const radius = (size - strokeWidth) / 2;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className="shrink-0"
      role="img"
      aria-label={`${hours} hours a week`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={trackColor}
        strokeWidth={strokeWidth}
      />
      <path
        d={`M ${size / 2} ${strokeWidth / 2} A ${radius} ${radius} 0 0 1 ${
          size / 2 + radius * Math.sin((Math.PI * 2) / 3)
        } ${size / 2 - radius * Math.cos((Math.PI * 2) / 3)}`}
        fill="none"
        stroke={barColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <text
        x="50%"
        y="47%"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size * 0.32}
        fontWeight="600"
        fill={textColor}
      >
        {hours}
      </text>
      <text
        x="50%"
        y="70%"
        textAnchor="middle"
        fontSize={size * 0.16}
        fill={labelColor}
      >
        h/wk
      </text>
    </svg>
  );
};

export default LeafGlyph;
