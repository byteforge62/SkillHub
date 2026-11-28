import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

/** Small leaf glyph shared by the branch bar. */
const LeafGlyph = () => (
  <svg
    viewBox="0 0 16 16"
    width="14"
    height="14"
    fill="none"
    className="branch-bar__glyph"
    aria-hidden="true"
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

const branches = [
  { to: "/courses", name: "Courses", countKey: "courseCount" },
  { to: "/tools", name: "Tools", countKey: "toolCount" },
  { to: "/events", name: "Workshops", countKey: "eventCount" },
  { to: "/communities", name: "Communities", countKey: "communityCount" },
];

/** One ruled line with the four ways into the product. */
export const BranchBar = ({
  courseCount = 0,
  toolCount = 0,
  eventCount = 0,
  communityCount = 0,
}) => {
  const counts = { courseCount, toolCount, eventCount, communityCount };

  return (
    <nav className="branch-bar" aria-label="Where to start">
      <div className="container-wide branch-bar__inner">
        {branches.map((branch) => {
          const count = counts[branch.countKey];

          return (
            <Link key={branch.to} to={branch.to} className="branch-bar__item">
              <LeafGlyph />
              <span className="branch-bar__name">{branch.name}</span>

              {count > 0 && <span className="branch-bar__count">{count}</span>}

              <ArrowUpRight
                size={13}
                strokeWidth={1.8}
                className="branch-bar__arrow"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

/** Large outlined leaf used once, behind the closing line. */
export const BranchSprig = ({ className }) => (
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
      fillOpacity="0.18"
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

export default BranchBar;
