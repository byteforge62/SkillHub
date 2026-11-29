import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/**
 * The honest state of the unfinished work. Statuses are words, not dates:
 * nothing here is a promise about when a feature ships.
 */
const groups = [
  {
    label: "Just shipped",
    items: [
      {
        title: "Timestamped video links",
        note: "A lesson can open its video at an exact start and stop second, so you watch the passage the lesson is about.",
        status: "Shipped",
      },
      {
        title: "Cost and time on resources",
        note: "Each resource carries its pricing tier — free, freemium or paid — and an estimated read or watch time when the author knows it.",
        status: "Shipped",
      },
      {
        title: "Link health checks",
        note: "A background worker visits every resource URL on a schedule, records the HTTP status and flags the ones that answer 404.",
        status: "Shipped",
      },
      {
        title: "Rich link previews",
        note: "A pasted URL resolves to its own title, summary, thumbnail, video length and repository stars before anyone opens it.",
        status: "Shipped",
      },
      {
        title: "Semantic search",
        note: "Describe what you want to learn and the catalog ranks courses and resources by meaning, not just shared words.",
        status: "Shipped",
      },
      {
        title: "Study packs",
        note: "Any lesson resource can become three summary points and five flashcards, generated from the page itself.",
        status: "Shipped",
      },
      {
        title: "Duplicate checks",
        note: "A resource link is compared with the library before it is saved, and an existing entry is surfaced instead of a copy.",
        status: "Shipped",
      },
      {
        title: "Live study rooms",
        note: "Up to five learners edit one shared note, with coloured cursors and a saved copy waiting on reconnect.",
        status: "Shipped",
      },
      {
        title: "Notifications and activity",
        note: "Upvotes, doubts and broken links on your work arrive over a socket, and an activity feed shows what the site has been doing.",
        status: "Shipped",
      },
      {
        title: "Skill paths",
        note: "Published courses form a graph by shared tag and level, so you can see what to take before what.",
        status: "Shipped",
      },
      {
        title: "Docker and CI",
        note: "The stack runs from one compose file, and every pull request is linted and tested by GitHub Actions.",
        status: "Shipped",
      },
    ],
  },
  {
    label: "Next",
    items: [
      {
        title: "Exam mode",
        note: "Quizzes that hold the result until the last question, then print a section-by-section summary to revise from.",
        status: "In build",
      },
      {
        title: "Syllabus facets",
        note: "Filter the catalog by exam and syllabus code, next to the level and category filters that already exist.",
        status: "In build",
      },
    ],
  },
  {
    label: "On the bench",
    items: [
      {
        title: "Structured reviews",
        note: "A rubric per course instead of a free-text comment box.",
        status: "Planned",
      },
      {
        title: "Saved stacks",
        note: "Collect the resources for a topic into folders you can return to.",
        status: "Planned",
      },
      {
        title: "Doubt corner",
        note: "An open question queue where answered doubts leave the queue.",
        status: "Planned",
      },
      {
        title: "Contributor badges",
        note: "Recognition for the people answering questions and reviewing lessons.",
        status: "Planned",
      },
    ],
  },
];

export const RoadmapSection = () => (
  <section id="roadmap" className="landing-section">
    <div className="container-wide">
      <div className="landing-section__grid">
        <div className="landing-section__head">
          <h2 className="landing-h2">What is being built next</h2>
          <p className="landing-section__desc">
            A working board, kept in the open. The features are listed as they
            actually stand, with no dates attached to the ones still being
            designed.
          </p>

          <Link to="/courses" className="landing-link">
            Use what is finished
            <ArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>

        <div className="landing-section__body">
          <div className="bench">
            {groups.map((group) => (
              <div key={group.label} className="bench-group">
                <h3 className="bench-group__label">{group.label}</h3>

                <ul className="bench-list">
                  {group.items.map((item) => (
                    <li key={item.title} className="bench-item">
                      <p className="bench-item__title">{item.title}</p>
                      <p className="bench-item__note">{item.note}</p>
                      <p
                        className="bench-item__status"
                        data-status={item.status.toLowerCase().replace(/\s+/g, "-")}
                      >
                        {item.status}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default RoadmapSection;
