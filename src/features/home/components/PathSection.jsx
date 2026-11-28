import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const steps = [
  {
    title: "Sections in the author's order",
    body: "A course is built from sections, and a section from lessons. Video, reading, code and resources arrive in the sequence the instructor arranged them.",
  },
  {
    title: "A quiz closes each stretch",
    body: "Quiz blocks sit between sections. Submitting an attempt returns a marked result, so you find out whether the material landed before moving on.",
  },
  {
    title: "Completion is written down",
    body: "Finishing a lesson records it against your enrollment. The percentage on your dashboard is the sum of lessons actually completed.",
  },
];

/** How a course actually runs, in three ruled columns. */
export const PathSection = () => (
  <section id="how-it-works" className="landing-section">
    <div className="container-wide">
      <div className="landing-section__grid">
        <div className="landing-section__head">
          <h2 className="landing-h2">How a course runs</h2>
          <p className="landing-section__desc">
            The order is the point. Lessons, quizzes and progress follow one
            sequence from the first evening to the last lesson.
          </p>

          <Link to="/courses" className="landing-link">
            Start at the catalog
            <ArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>

        <div className="landing-section__body">
          <ol className="path-list">
            {steps.map((step) => (
              <li key={step.title} className="path-step">
                <span className="path-step__mark" aria-hidden="true" />
                <h3 className="path-step__title">{step.title}</h3>
                <p className="path-step__body">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  </section>
);

export default PathSection;
