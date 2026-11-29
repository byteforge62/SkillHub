import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import "../../../styles/landing.css";

import { HeroSection } from "../components/HeroSection";
import { MetricsStrip } from "../components/MetricsStrip";
import { PathSection } from "../components/PathSection";
import { ExplorerSection } from "../components/ExplorerSection";
import { EventsPreview } from "../components/EventsPreview";
import { CommunitiesSection } from "../components/CommunitiesSection";
import { ShippedSection } from "../components/ShippedSection";
import { RoadmapSection } from "../components/RoadmapSection";
import { QuestionsSection } from "../components/QuestionsSection";
import { LearnerStrip } from "../components/LearnerStrip";
import { BranchBar, BranchSprig } from "../components/BranchArt";

import Button from "@/components/ui/Button";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser";
import { getCourses, getFeaturedCourses } from "@/features/courses/api/courseApi";
import { getEvents, rsvpEvent } from "@/features/events/api/eventsApi";
import { getCommunities } from "@/features/community/api/communityApi";
import {
  getLearnerSummary,
  getPlatformStats,
  getTools,
  toggleSprintTask,
} from "@/features/platform/api/platformApi";
import toolRegistry from "@/features/tools/toolRegistry";

const ClosingBand = () => (
  <section className="landing-close">
    <BranchSprig className="landing-close__leaf" />

    <div className="container-wide landing-close__inner">
      <div>
        <h2 className="landing-close__title">
          Pick one course. Finish the first lesson tonight.
        </h2>

        <p className="landing-close__desc">
          Progress is saved lesson by lesson, so an evening&apos;s work is never
          lost. The catalog, the tools and the workshop calendar all sit behind
          the same account.
        </p>
      </div>

      <div className="landing-close__actions">
        <Button as={Link} to="/register" size="lg" iconRight={ArrowRight}>
          Create an account
        </Button>

        <Button as={Link} to="/login" size="lg" variant="secondary">
          Sign in
        </Button>
      </div>
    </div>
  </section>
);

export const LandingPage = () => {
  const { data: user } = useCurrentUser();
  const queryClient = useQueryClient();

  const statsQuery = useQuery({
    queryKey: ["platform-stats"],
    queryFn: getPlatformStats,
    staleTime: 60 * 1000,
  });

  const toolsQuery = useQuery({
    queryKey: ["platform-tools"],
    queryFn: () => getTools(),
    staleTime: 5 * 60 * 1000,
  });

  const learnerQuery = useQuery({
    queryKey: ["learner-summary"],
    queryFn: getLearnerSummary,
    enabled: Boolean(user),
    retry: false,
  });

  const eventsQuery = useQuery({
    queryKey: ["events", "upcoming", 1],
    queryFn: () => getEvents({ page: 1, limit: 4 }),
  });

  const communitiesQuery = useQuery({
    queryKey: ["communities"],
    queryFn: getCommunities,
  });

  const coursesQuery = useQuery({
    queryKey: ["landing-courses", Boolean(user)],
    queryFn: () =>
      user
        ? getCourses({ page: 1, limit: 12, sort: "newest" })
        : getFeaturedCourses({ limit: 12 }),
    staleTime: 60 * 1000,
  });

  const sprintMutation = useMutation({
    mutationFn: toggleSprintTask,
    onSuccess: (data) => {
      queryClient.setQueryData(["learner-summary"], (current) =>
        current ? { ...current, sprintTasks: data.sprintTasks } : current,
      );
    },
  });

  const rsvpMutation = useMutation({
    mutationFn: rsvpEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });

  const courseList = user
    ? coursesQuery.data?.data?.courses ?? []
    : coursesQuery.data?.data ?? [];
  const events = eventsQuery.data?.data ?? [];
  const communities = communitiesQuery.data?.data ?? [];
  const tools = toolsQuery.data ?? [];
  const stats = statsQuery.data;
  const learner = user ? learnerQuery.data ?? null : null;

  const toolCount = stats?.toolsCount ?? toolRegistry.length;

  const metrics = [
    { label: "Courses published", value: stats?.coursesCount ?? "—" },
    { label: "Members learning", value: stats?.learnersCount ?? "—" },
    { label: "Browser tools", value: toolCount },
    { label: "Scheduled events", value: stats?.eventsCount ?? "—" },
  ];

  return (
    <div className="landing-shell">
      <HeroSection
        course={courseList[0] ?? null}
        learner={learner}
        event={events[0] ?? null}
        tool={tools[0] ?? toolRegistry[0] ?? null}
        courseCount={stats?.coursesCount ?? courseList.length}
        toolCount={toolCount}
      />

      <BranchBar
        courseCount={stats?.coursesCount ?? courseList.length}
        toolCount={toolCount}
        eventCount={stats?.eventsCount ?? events.length}
        communityCount={communities.length}
      />

      <LearnerStrip
        learner={learner}
        onToggleSprintTask={
          user ? (index) => sprintMutation.mutate(index) : undefined
        }
        pending={sprintMutation.isPending}
      />

      <div className="container-wide">
        <MetricsStrip items={metrics} isLoading={statsQuery.isLoading} />
      </div>

      <PathSection />

      <ExplorerSection
        courses={courseList}
        isLoading={coursesQuery.isLoading}
        isError={coursesQuery.isError}
        refetch={coursesQuery.refetch}
        tools={tools}
        toolCount={toolCount}
      />

      <EventsPreview
        events={events}
        isLoading={eventsQuery.isLoading}
        isError={eventsQuery.isError}
        refetch={eventsQuery.refetch}
        onRsvp={user ? (eventId) => rsvpMutation.mutate(eventId) : undefined}
        rsvpPendingId={rsvpMutation.isPending ? rsvpMutation.variables : null}
      />

      <CommunitiesSection
        communities={communities}
        isLoading={communitiesQuery.isLoading}
        isError={communitiesQuery.isError}
        refetch={communitiesQuery.refetch}
      />

      <ShippedSection />

      <RoadmapSection />

      <QuestionsSection />

      <ClosingBand />
    </div>
  );
};

export default LandingPage;
