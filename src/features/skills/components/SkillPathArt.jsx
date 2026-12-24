/**
 * Custom SVG art for the Skill paths page. Every shape uses currentColor, so
 * the caller sets tone and opacity with a text-* class.
 */

/** Winding learning path with milestones and a flag, for the dark header. */
export const SkillPathMapArt = ({ className }) => (
  <svg
    viewBox="0 0 420 300"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* soft grid */}
    <g opacity="0.5">
      <path d="M40 40h340M40 100h340M40 160h340M40 220h340M40 280h340" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 8" />
      <path d="M100 20v260M180 20v260M260 20v260M340 20v260" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 8" />
    </g>

    {/* the path */}
    <path
      d="M58 248 C 110 248, 112 186, 160 186 S 208 234, 250 198 S 286 112, 330 112 S 352 60, 372 56"
      stroke="currentColor"
      strokeWidth="10"
      strokeLinecap="round"
      opacity="0.55"
    />
    <path
      d="M58 248 C 110 248, 112 186, 160 186 S 208 234, 250 198 S 286 112, 330 112 S 352 60, 372 56"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeDasharray="1 12"
    />

    {/* milestones */}
    {[
      [58, 248],
      [160, 186],
      [250, 198],
      [330, 112],
    ].map(([cx, cy], index) => (
      <g key={`${cx}-${cy}`}>
        <circle cx={cx} cy={cy} r={index === 0 ? 20 : 16} fill="currentColor" opacity="0.25" />
        <circle cx={cx} cy={cy} r={index === 0 ? 12 : 9} fill="currentColor" />
        <circle cx={cx} cy={cy} r={index === 0 ? 5 : 3.5} fill="#0b3025" opacity="0.55" />
      </g>
    ))}

    {/* cards branching from the path */}
    <g opacity="0.9">
      <rect x="186" y="62" width="74" height="44" rx="10" stroke="currentColor" strokeWidth="2" />
      <path d="M198 78h34M198 89h22" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M226 106v34" stroke="currentColor" strokeWidth="2" strokeDasharray="3 6" />

      <rect x="78" y="120" width="58" height="36" rx="9" stroke="currentColor" strokeWidth="2" />
      <path d="M90 133h24M90 142h14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M126 156c22 4 22 18 34 22" stroke="currentColor" strokeWidth="2" strokeDasharray="3 6" />
    </g>

    {/* flag at the finish */}
    <g>
      <path d="M372 56V16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M372 18l30 10-30 11z" fill="currentColor" opacity="0.85" />
    </g>
  </svg>
);

/** Small route mark: start dot, curved path, finish arrow. */
export const ExternalRoadmapGlyph = ({ size = 14, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="5.5" cy="18.5" r="2.6" stroke="currentColor" strokeWidth="1.9" />
    <circle cx="18.5" cy="5.5" r="2.6" stroke="currentColor" strokeWidth="1.9" />
    <path
      d="M8 16.5c2.4-1 1.6-4 4-5s1.6-4 4-5.2"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M13.6 5.2h4.2v4.2"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.9"
    />
  </svg>
);

/** Faint corner art for dark roadmap cards: stacked path nodes. */
export const RoadmapCornerArt = ({ className }) => (
  <svg
    viewBox="0 0 160 160"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="118" cy="118" r="56" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 7" />
    <circle cx="118" cy="118" r="36" stroke="currentColor" strokeWidth="1.2" />
    <path d="M32 150c34-8 52-38 62-66s24-42 48-48" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
    <circle cx="96" cy="80" r="5" fill="currentColor" />
    <circle cx="142" cy="36" r="7" fill="currentColor" opacity="0.8" />
    <path d="M124 118h26M118 108v20" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
  </svg>
);
