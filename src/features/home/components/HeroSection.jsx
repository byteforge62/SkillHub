import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Wrench } from "lucide-react";

import Button from "@/components/ui/Button";
import {
  CatalogCard,
  NextLessonCard,
  ToolTile,
  WorkshopChip,
} from "./HeroCards";
import { fadeUp, stagger } from "@/lib/motion";

const cardUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 200, damping: 24 },
  },
};

/**
 * The opening screen: a misty fern photograph carrying the left half, three
 * pieces of the real product floating over it, and the statement on the paper
 * side. Nothing in the deck is invented — each card links to its own record.
 */
export const HeroSection = ({
  course = null,
  learner = null,
  event = null,
  tool = null,
  courseCount = 0,
  toolCount = 0,
}) => (
  <section className="landing-hero">
    <div className="landing-hero__media" aria-hidden="true" />

    <div className="container-wide landing-hero__inner">
      <motion.div
        className="landing-hero__workspace"
        variants={stagger(0.2, 0.1)}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={cardUp}>
          {course || learner?.activeCourseProgress ? (
            <NextLessonCard
              course={course}
              progress={learner?.activeCourseProgress ?? null}
            />
          ) : (
            <CatalogCard />
          )}
        </motion.div>

        <motion.div variants={cardUp}>
          <ToolTile tool={tool} />
        </motion.div>

        <motion.div variants={cardUp}>
          <WorkshopChip event={event} />
        </motion.div>
      </motion.div>

      <motion.div
        variants={stagger(0.06, 0.07)}
        initial="hidden"
        animate="visible"
        className="landing-hero__copy"
      >
        <motion.h1 variants={fadeUp} className="landing-title">
          Learn the skill.
          <br />
          Keep the proof.
        </motion.h1>

        <motion.p variants={fadeUp} className="landing-lead">
          SkillHub is a course library: lessons in sequence, quizzes that check
          the work, and progress that stays with your account. Practise with the
          browser tools in between, then take your questions to a workshop.
        </motion.p>

        <motion.div variants={fadeUp} className="landing-hero__actions">
          <Button as={Link} to="/courses" size="lg" iconRight={ArrowRight}>
            Browse the catalog
          </Button>

          <Button
            as={Link}
            to="/tools"
            size="lg"
            variant="secondary"
            iconLeft={Wrench}
          >
            Open a tool
          </Button>
        </motion.div>

        <motion.p variants={fadeUp} className="landing-hero__facts">
          <span>
            {courseCount > 0
              ? `${courseCount} courses published`
              : "Courses from working instructors"}
          </span>

          <span className="landing-fact-rule" aria-hidden="true" />

          <span>
            {toolCount > 0
              ? `${toolCount} tools, nothing to install`
              : "Tools that run in your browser"}
          </span>
        </motion.p>
      </motion.div>
    </div>
  </section>
);

export default HeroSection;
