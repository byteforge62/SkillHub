/**
 * Custom artwork for Communities. Shapes use `currentColor`, so the theme
 * tokens set the color on light and dark cards.
 */

/** Small brand leaf used beside headings. */
export const CommunityLeaf = ({ className, size = 14 }) => (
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

/** Two speech bubbles with typing dots — hero and card background. */
export const ConversationArt = ({ className }) => (
  <svg
    viewBox="0 0 240 200"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M34 46h104a10 10 0 0 1 10 10v52a10 10 0 0 1-10 10H78l-24 22 4-22H34a10 10 0 0 1-10-10V56a10 10 0 0 1 10-10Z"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M50 72h72M50 92h48"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      opacity="0.75"
    />
    <path
      d="M158 96h48a10 10 0 0 1 10 10v34a10 10 0 0 1-10 10h-14l2 16-18-16h-18a10 10 0 0 1-10-10v-34a10 10 0 0 1 10-10Z"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <circle cx="172" cy="123" r="3" fill="currentColor" opacity="0.6" />
    <circle cx="188" cy="123" r="3" fill="currentColor" opacity="0.45" />
    <circle cx="204" cy="123" r="3" fill="currentColor" opacity="0.3" />
    <circle cx="208" cy="46" r="3" fill="currentColor" opacity="0.35" />
    <circle cx="24" cy="164" r="2.5" fill="currentColor" opacity="0.3" />
  </svg>
);

/** Concentric rings joined by dots — corner background for room cards. */
export const CommunityRingArt = ({ className }) => (
  <svg
    viewBox="0 0 160 160"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="118" cy="122" r="62" stroke="currentColor" strokeWidth="1.6" />
    <circle
      cx="118"
      cy="122"
      r="42"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeDasharray="5 8"
      opacity="0.8"
    />
    <circle cx="118" cy="122" r="22" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="118" cy="122" r="6" fill="currentColor" fillOpacity="0.55" />
    <path
      d="M14 68c26-6 44-22 56-46"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.7"
    />
    <circle cx="32" cy="40" r="3" fill="currentColor" opacity="0.5" />
    <circle cx="64" cy="20" r="2" fill="currentColor" opacity="0.4" />
  </svg>
);

/** Large outlined leaf used as a quiet corner background. */
export const CommunitySprigArt = ({ className }) => (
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

export default CommunityLeaf;
