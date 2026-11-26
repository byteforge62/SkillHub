import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { HeroSection } from "../components/HeroSection";
import { MetricsStrip } from "../components/MetricsStrip";
import { ExplorerSection } from "../components/ExplorerSection";
import { EventsPreview } from "../components/EventsPreview";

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

  const metrics = [
    {
      label: "Courses published",
      value: stats?.coursesCount ?? "—",
    },
    {
      label: "Members learning",
      value: stats?.learnersCount ?? "—",
    },
    {
      label: "Browser tools",
      value: stats?.toolsCount ?? toolRegistry.length,
    },
    {
      label: "Scheduled events",
      value: stats?.eventsCount ?? "—",
    },
  ];

  return (
    <div className="bg-canvas">
      <HeroSection
        course={courseList[0] ?? null}
        event={events[0] ?? null}
        community={communities[0] ?? null}
        toolCount={stats?.toolsCount ?? toolRegistry.length}
        learner={user ? learnerQuery.data ?? null : null}
        onToggleSprintTask={
          user ? (index) => sprintMutation.mutate(index) : undefined
        }
        sprintPending={sprintMutation.isPending}
      />

      <div className="container-wide pt-8">
        <MetricsStrip items={metrics} isLoading={statsQuery.isLoading} />
      </div>

      <ExplorerSection
        courses={courseList}
        isLoading={coursesQuery.isLoading}
        isError={coursesQuery.isError}
        refetch={coursesQuery.refetch}
        tools={tools}
        toolCount={stats?.toolsCount ?? toolRegistry.length}
      />

      <EventsPreview
        events={events}
        isLoading={eventsQuery.isLoading}
        isError={eventsQuery.isError}
        refetch={eventsQuery.refetch}
        onRsvp={user ? (eventId) => rsvpMutation.mutate(eventId) : undefined}
        rsvpPendingId={rsvpMutation.isPending ? rsvpMutation.variables : null}
      />
    </div>
  );
};

export default LandingPage;
