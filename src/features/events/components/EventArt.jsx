/**
 * Custom artwork for Events: a small SVG glyph for each category and two
 * larger background pieces for the hero and cards. Shapes use `currentColor`.
 */

/** Category glyph: pen (workshop), screen (webinar), book (study group),
 *  bubble (meetup), question (AMA), bolt (hackathon). */
export const EventGlyph = ({ category = "workshop", size = 14, className }) => {
  if (category === "webinar") {
    return (
      <svg
        viewBox="0 0 16 16"
        width={size}
        height={size}
        fill="none"
        className={className}
        aria-hidden="true"
        focusable="false"
      >
        <rect
          x="1.6"
          y="2.8"
          width="12.8"
          height="8.4"
          rx="1.6"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M6.6 5.3c0-.4.4-.6.7-.4l2.8 1.8c.3.2.3.6 0 .8L7.3 9.3c-.3.2-.7 0-.7-.4V5.3Z"
          fill="currentColor"
        />
        <path
          d="M5.2 13.4h5.6"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (category === "study-group") {
    return (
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
          d="M8 4.2C6.6 3.1 4.8 2.7 2.4 3v9c2.4-.3 4.2.1 5.6 1.2 1.4-1.1 3.2-1.5 5.6-1.2V3c-2.4-.3-4.2.1-5.6 1.2Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M8 4.4v8.6"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (category === "meetup") {
    return (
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
          d="M2.2 4.4c0-.9.7-1.6 1.6-1.6h5.4c.9 0 1.6.7 1.6 1.6v3.2c0 .9-.7 1.6-1.6 1.6H6.4l-2.6 2 .4-2H3.8c-.9 0-1.6-.7-1.6-1.6V4.4Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M12.2 5.6c.9 0 1.6.7 1.6 1.6v2.6c0 .9-.7 1.6-1.6 1.6h-.2l.3 1.5-1.9-1.5h-1.9"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (category === "ama") {
    return (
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
          d="M2 4.6C2 3.7 2.7 3 3.6 3h8.8c.9 0 1.6.7 1.6 1.6v4.8c0 .9-.7 1.6-1.6 1.6H7.6L5 13.2l.4-2.2H3.6c-.9 0-1.6-.7-1.6-1.6V4.6Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M6.2 6.2c.1-.8.7-1.3 1.5-1.3.9 0 1.5.5 1.5 1.2 0 .6-.3.9-.8 1.2-.4.2-.6.4-.6.8"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="7.8" cy="9.4" r="0.8" fill="currentColor" />
      </svg>
    );
  }

  if (category === "hackathon") {
    return (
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
          d="M9.2 1.8 3.4 9h3.4l-.8 5.2L11.8 7H8.3l.9-5.2Z"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // workshop
  return (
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
        d="M2.4 13.6l1-3.4 7.1-7.1a1.2 1.2 0 0 1 1.7 0l.7.7a1.2 1.2 0 0 1 0 1.7l-7.1 7.1-3.4 1Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 4.2 11.8 6.6"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
};

/** Calendar page with event dots — hero background and empty-state art. */
export const EventCalendarArt = ({ className }) => (
  <svg
    viewBox="0 0 280 220"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <rect
      x="42"
      y="34"
      width="196"
      height="160"
      rx="14"
      fill="currentColor"
      fillOpacity="0.08"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M42 76h196"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="M78 24v22M202 24v22"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M42 116h196M42 156h196M91 76v118M140 76v118M189 76v118"
      stroke="currentColor"
      strokeWidth="1.2"
      opacity="0.55"
    />
    <circle cx="66" cy="96" r="8" fill="currentColor" fillOpacity="0.55" />
    <rect
      x="107"
      y="86"
      width="22"
      height="20"
      rx="6"
      fill="currentColor"
      fillOpacity="0.35"
    />
    <circle cx="213" cy="136" r="9" fill="currentColor" fillOpacity="0.45" />
    <rect
      x="154"
      y="166"
      width="24"
      height="10"
      rx="5"
      fill="currentColor"
      fillOpacity="0.35"
    />
    <path
      d="M248 120c10 1 18 8 22 18-10 0-19-5-24-15"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="22" cy="60" r="2.5" fill="currentColor" opacity="0.35" />
    <circle cx="256" cy="168" r="2.5" fill="currentColor" opacity="0.3" />
  </svg>
);

/** Ringed orbit with spark marks — corner background for dark event cards. */
export const EventCornerArt = ({ className }) => (
  <svg
    viewBox="0 0 160 160"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="112" cy="118" r="64" stroke="currentColor" strokeWidth="1.5" />
    <circle
      cx="112"
      cy="118"
      r="44"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeDasharray="4 8"
      opacity="0.8"
    />
    <circle cx="112" cy="118" r="22" stroke="currentColor" strokeWidth="1.4" />
    <path
      d="M112 106v24M100 118h24"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.8"
    />
    <circle cx="26" cy="44" r="3" fill="currentColor" opacity="0.5" />
    <circle cx="58" cy="22" r="2" fill="currentColor" opacity="0.4" />
  </svg>
);

export default EventGlyph;
