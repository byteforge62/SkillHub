import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const questions = [
  {
    q: "Do I need an account to try the tools?",
    a: "No. The browser tools open for anyone. Courses, saved progress, workshops and rooms need an account, because each of them writes something against it.",
  },
  {
    q: "Where does my progress live?",
    a: "Against your enrollment, lesson by lesson. Closing the tab or changing browser does not reset it — signing back in returns you to the last lesson you completed.",
  },
  {
    q: "Are the tools separate downloads?",
    a: "No. Formatters, decoders and testers run on the page you are already on, with nothing to install and nothing to keep updated.",
  },
  {
    q: "How does a course get published?",
    a: "An instructor builds it in Studio: sections, lessons, quizzes and resources. It appears in the catalog once it is published.",
  },
];

/** Plain answers, folded into ruled rows. */
export const QuestionsSection = () => (
  <section id="questions" className="landing-section">
    <div className="container-wide">
      <div className="landing-section__grid">
        <div className="landing-section__head">
          <h2 className="landing-h2">Questions before you start</h2>
          <p className="landing-section__desc">
            The short answers to what people ask most often about accounts,
            progress and the tools.
          </p>

          <Link to="/register" className="landing-link">
            Create an account
            <ArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>

        <div className="landing-section__body">
          <div className="qa">
            {questions.map((item) => (
              <details key={item.q}>
                <summary>
                  {item.q}
                  <span className="qa__sign" aria-hidden="true" />
                </summary>
                <p className="qa__a">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default QuestionsSection;
