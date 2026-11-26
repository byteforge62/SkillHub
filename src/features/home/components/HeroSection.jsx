import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Wrench } from "lucide-react";

import { AvatarStack } from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import { HeroWidgets } from "./HeroWidgets";
import { fadeUp, stagger } from "@/lib/motion";

export const HeroSection = ({
  course = null,
  community = null,
  toolCount = 0,
  learner = null,
  onToggleSprintTask,
  sprintPending = false,
}) => {
  const prefersReduced = useReducedMotion();
  const learners = community?.recentMembers || [];
  const memberCount = community?.memberCount ?? 0;

  return (
    <section className="relative overflow-hidden border-b border-line bg-canvas pb-14 pt-12 sm:pt-16 lg:pb-20 lg:pt-20">
      <div
        className="paper-texture pointer-events-none absolute inset-0"
        aria-hidden="true"
      />

      <div className="container-wide relative">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
          <motion.div
            variants={stagger(0.04, 0.07)}
            initial="hidden"
            animate="visible"
            className="pt-2"
          >
            <motion.p variants={fadeUp} className="eyebrow-row mb-5">
              <span className="accent-rule" aria-hidden="true" />
              Courses, tools and workshops in one account
            </motion.p>

            <motion.h1
              variants={fadeUp}
              className="display-hero max-w-[19ch] text-text-primary"
            >
              Learn a skill, then prove it.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-6 max-w-[50ch] text-[16.5px] leading-[1.7] text-text-secondary"
            >
              SkillHub runs structured courses with lessons, quizzes and saved
              progress. Practise with browser tools, join a workshop, and keep
              every course you finish in one place.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-8 flex flex-wrap items-center gap-2.5"
            >
              <Button as={Link} to="/courses" size="lg" iconRight={ArrowRight}>
                Browse courses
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

            <motion.div
              variants={fadeUp}
              className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-5"
            >
              {learners.length > 0 ? (
                <AvatarStack
                  people={learners}
                  max={4}
                  size="sm"
                  label={
                    memberCount > 0
                      ? `${memberCount} members in the community`
                      : undefined
                  }
                />
              ) : (
                <span className="text-[13px] text-text-muted">
                  Courses, workshops and tools in one account
                </span>
              )}

              <span className="h-4 w-px bg-line" aria-hidden="true" />

              <span className="text-[13px] text-text-secondary">
                {toolCount > 0 ? `${toolCount} browser tools` : "Browser tools"} —
                no install
              </span>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReduced ? 0 : 0.45,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative w-full lg:mt-1"
          >
            <div className="relative">
              <HeroWidgets
                learner={learner}
                progress={learner?.activeCourseProgress}
                course={course}
                onToggleSprintTask={onToggleSprintTask}
                sprintPending={sprintPending}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
