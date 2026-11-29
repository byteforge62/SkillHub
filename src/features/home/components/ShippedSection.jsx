import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";

/**
 * The work that landed most recently, described in the same ruled index as the
 * rest of the page. Three rows are real destinations; the pipeline row is
 * informational because it has no screen of its own.
 */
const shipped = [
  {
    title: "Live study rooms",
    note: "Up to five learners edit one shared note together, with coloured cursors and the note saved for whoever reconnects.",
    meta: "Up to 5",
    to: "/rooms",
  },
  {
    title: "Notifications and activity",
    note: "Upvotes, doubts and broken links on your work arrive live, and an activity feed records what the community has been doing.",
    meta: "Live",
    to: "/activity",
  },
  {
    title: "Skill paths",
    note: "Published courses are arranged by shared topic and level, so a path shows what to take before what. Each node opens its course.",
    meta: "Graph",
    to: "/skills",
  },
  {
    title: "Docker and CI",
    note: "The whole stack starts from one compose file, and every pull request is linted and tested by GitHub Actions before it can merge.",
    meta: "Pipeline",
    to: null,
  },
];

export const ShippedSection = () => (
  <section id="shipped" className="landing-section">
    <div className="container-wide">
      <div className="landing-section__grid">
        <div className="landing-section__head">
          <h2 className="landing-h2">Recently shipped</h2>
          <p className="landing-section__desc">
            The newest parts of the workspace, open to every signed-in member
            from the day they landed.
          </p>

          <Link to="/dashboard" className="landing-link">
            Open the workspace
            <ArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>

        <div className="landing-section__body">
          <div className="rooms">
            {shipped.map((item) => {
              const content = (
                <>
                  <span className="min-w-0">
                    <span className="room-row__name block">{item.title}</span>
                    <span className="room-row__desc">{item.note}</span>
                  </span>

                  <span className="room-row__meta">{item.meta}</span>

                  {item.to ? (
                    <ArrowUpRight
                      size={15}
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                  ) : (
                    <span aria-hidden="true" />
                  )}
                </>
              );

              return item.to ? (
                <Link key={item.title} to={item.to} className="room-row">
                  {content}
                </Link>
              ) : (
                <div key={item.title} className="room-row">
                  {content}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default ShippedSection;
