import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Hash,
  MessageSquare,
  MessagesSquare,
  Plus,
  RefreshCw,
} from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Input, { Textarea } from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";

import { createCommunity, getCommunities } from "../api/communityApi";
import {
  CommunityLeaf,
  CommunityRingArt,
  CommunitySprigArt,
  ConversationArt,
} from "../components/CommunityArt";

const channelHandle = (name) =>
  `#${String(name || "community")
    .toLowerCase()
    .replace(/\s+/g, "-")}`;

const CommunityCard = ({ community }) => {
  const people = community.recentMembers?.length
    ? community.recentMembers
    : community.members || [];
  const visible = people.slice(0, 3);
  const overflow = Math.max(people.length - visible.length, 0);
  const memberCount = community.memberCount ?? community.members?.length ?? 0;
  const postCount = community.postCount ?? 0;

  return (
    <Link
      to={`/communities/${community._id}`}
      className="group relative flex min-h-[178px] flex-col overflow-hidden rounded-[14px] border border-line bg-forest-deep p-4 text-text-on-dark shadow-[var(--shadow-card)] transition-colors hover:border-white/25"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_6%,rgba(63,201,163,0.22),transparent_58%)]" />
        <CommunityRingArt className="absolute -bottom-12 -right-10 h-40 w-40 text-white/10" />
      </div>

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-white/15 bg-white/10 text-primary-light backdrop-blur">
            <Hash size={16} aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <h3 className="truncate text-[14px] font-semibold tracking-[-0.01em] text-white group-hover:text-primary-light">
              {channelHandle(community.name)}
            </h3>
            <p className="mt-0.5 text-[11.5px] text-text-on-dark-muted">
              {memberCount} {memberCount === 1 ? "member" : "members"}
            </p>
          </div>
        </div>

        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-text-on-dark backdrop-blur transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary">
          <ArrowUpRight size={13} aria-hidden="true" />
        </span>
      </div>

      <p className="relative mt-3 line-clamp-2 text-[12.5px] leading-5 text-text-on-dark-secondary">
        {community.description}
      </p>

      <div className="relative mt-auto flex items-center justify-between gap-2 pt-3">
        {people.length > 0 ? (
          <div className="flex items-center">
            {visible.map((person, index) => (
              <Avatar
                key={person?.userId || person?._id || person?.fullname || index}
                src={person?.avatar}
                name={person?.fullname || person?.name}
                email={person?.email}
                size="sm"
                className={`border-2 border-[#0d2e25] ${
                  index > 0 ? "-ml-2" : ""
                }`}
              />
            ))}
            {overflow > 0 && (
              <span className="-ml-2 flex h-7 min-w-7 items-center justify-center rounded-full border-2 border-[#0d2e25] bg-white/15 px-1.5 text-[10.5px] font-semibold text-white">
                +{overflow}
              </span>
            )}
          </div>
        ) : (
          <span aria-hidden="true" />
        )}

        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.07] px-2 py-0.5 text-[11px] font-medium text-text-on-dark-secondary backdrop-blur-sm">
          <MessageSquare
            size={11}
            aria-hidden="true"
            className="text-primary-light"
          />
          {postCount} {postCount === 1 ? "post" : "posts"}
        </span>
      </div>
    </Link>
  );
};

export const CommunitiesPage = () => {
  const [form, setForm] = useState({ name: "", description: "" });
  const queryClient = useQueryClient();

  const {
    data: communitiesResponse,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["communities"],
    queryFn: getCommunities,
  });

  const createMutation = useMutation({
    mutationFn: createCommunity,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["communities"] });
      setForm({ name: "", description: "" });
    },
  });

  const communities = communitiesResponse?.data ?? [];

  return (
    <div className="pb-4">
      {/* Dark community header with conversation art and live chips */}
      <section className="relative overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgba(63,201,163,0.26),transparent_58%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_8%_100%,rgba(251,146,60,0.16),transparent_55%)]" />
          <ConversationArt className="absolute -right-4 -top-10 hidden h-72 w-80 text-white/10 lg:block" />
          <CommunitySprigArt className="absolute -bottom-16 left-1/3 hidden h-48 w-48 text-white/[0.06] xl:block" />
        </div>

        <div className="relative flex flex-col gap-4 px-5 py-5 sm:px-7 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-on-dark-secondary">
              <CommunityLeaf
                size={13}
                className="shrink-0 text-primary-light"
              />
              Communities
            </p>

            <h1 className="mt-1.5 font-display text-[26px] font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-[30px]">
              Rooms for the parts you can&apos;t learn alone
            </h1>

            <p className="mt-1.5 max-w-xl text-[13.5px] leading-[1.6] text-text-on-dark-secondary">
              Post a question, share a milestone, or read how someone else
              solved the same problem. Every community keeps its own discussion
              feed.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 md:pb-0.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-text-on-dark backdrop-blur">
              <MessagesSquare
                size={13}
                aria-hidden="true"
                className="text-primary-light"
              />
              {isLoading
                ? "Loading rooms…"
                : `${communities.length} ${
                    communities.length === 1 ? "room" : "rooms"
                  }`}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-text-on-dark backdrop-blur">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-primary-light"
              />
              Posts update live
            </span>
          </div>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="section-title flex items-center gap-1.5">
              <CommunityLeaf size={13} className="shrink-0 text-primary" />
              Explore communities
            </h2>
            {!isLoading && !isError && (
              <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-[12px] text-text-muted">
                {communities.length}{" "}
                {communities.length === 1 ? "community" : "communities"}
              </span>
            )}
          </div>

          {isLoading && (
            <div className="grid gap-3 sm:grid-cols-2" role="status">
              {[0, 1, 2, 3].map((item) => (
                <Skeleton key={item} className="h-[178px] rounded-[14px]" />
              ))}
              <span className="sr-only">Loading communities...</span>
            </div>
          )}

          {isError && (
            <EmptyState
              tone="error"
              icon={RefreshCw}
              title="Communities couldn't be loaded"
              description="We could not reach the community list. Try again in a moment."
              action={
                <Button variant="secondary" onClick={() => refetch()}>
                  Try again
                </Button>
              }
            />
          )}

          {!isLoading && !isError && communities.length === 0 && (
            <EmptyState
              icon={MessagesSquare}
              title="No communities yet"
              description="Create the first one and start the discussion."
            />
          )}

          {!isLoading && !isError && communities.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {communities.map((community) => (
                <CommunityCard key={community._id} community={community} />
              ))}
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <Card>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-primary-soft text-primary-strong">
                <Plus size={15} strokeWidth={2} aria-hidden="true" />
              </span>
              <h2 className="font-display text-[15px] font-semibold tracking-[-0.02em]">
                Start a community
              </h2>
            </div>

            <p className="mt-2 text-[12.5px] leading-5 text-text-muted">
              Give it a clear name — members should know the subject before
              they join.
            </p>

            <form
              className="mt-4 space-y-3.5"
              onSubmit={(event) => {
                event.preventDefault();
                createMutation.mutate({
                  name: form.name,
                  description: form.description,
                });
              }}
            >
              <Input
                label="Name"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                minLength={2}
                maxLength={100}
                placeholder="Frontend study group"
                required
              />

              <Textarea
                label="Description"
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                rows={3}
                maxLength={5000}
                placeholder="Who is this for, and what will you discuss?"
                required
              />

              {createMutation.isError && (
                <p className="text-[12.5px] text-error" role="alert">
                  {createMutation.error?.response?.data?.message ||
                    "The community could not be created."}
                </p>
              )}

              <Button
                fullWidth
                loading={createMutation.isPending}
                type="submit"
                iconLeft={Plus}
                size="sm"
              >
                Create community
              </Button>

              <p className="text-[11.5px] leading-[1.55] text-text-muted">
                Sign in first if you are browsing as a guest.
              </p>
            </form>
          </Card>

          <section className="relative overflow-hidden rounded-[12px] border border-line bg-forest-deep p-4 text-text-on-dark shadow-[var(--shadow-card)]">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgba(63,201,163,0.22),transparent_58%)]" />
              <CommunitySprigArt className="absolute -bottom-12 -right-10 h-36 w-36 text-white/10" />
            </div>

            <h2 className="relative flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-on-dark-secondary">
              <CommunityLeaf
                size={13}
                className="shrink-0 text-primary-light"
              />
              Prefer structured learning?
            </h2>

            <p className="relative mt-2 text-[12.5px] leading-5 text-text-on-dark-secondary">
              Courses pair discussion with lessons, quizzes and progress
              tracking.
            </p>

            <Link
              to="/courses"
              className="relative mt-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-text-on-dark backdrop-blur transition-colors hover:border-white/30 hover:bg-white/15"
            >
              Browse tracks
              <ArrowUpRight size={11} aria-hidden="true" />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default CommunitiesPage;
