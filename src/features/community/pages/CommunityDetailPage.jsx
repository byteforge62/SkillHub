import { useCallback, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Heart,
  MessageSquare,
  Pin,
  RefreshCw,
  Trash2,
  Users,
} from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { Textarea } from "@/components/ui/Input";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser";

import {
  addPostComment,
  createPost,
  deletePost,
  getCommunityById,
  getCommunityPosts,
  joinCommunity,
  leaveCommunity,
  togglePostLike,
} from "../api/communityApi";
import useCommunityRealtime from "../hooks/useCommunityRealtime";
import {
  applyCommentCreated,
  applyCommentDeleted,
  applyPostCreated,
  applyPostDeleted,
  applyPostLiked,
  applyPostUpdated,
  applyReplyCreated,
} from "../utils/postCache";
import {
  CommunityLeaf,
  CommunityRingArt,
  CommunitySprigArt,
  ConversationArt,
} from "../components/CommunityArt";

const userIdOf = (value) => String(value?._id ?? value ?? "");

const formatTimestamp = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Recently" : date.toLocaleString();
};

/** Shared dark-background layer for the room hero, post cards and rail. */
const DarkBackdrop = ({ art = "ring", tone = "emerald" }) => (
  <div className="pointer-events-none absolute inset-0" aria-hidden="true">
    <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
    <div
      className={
        tone === "amber"
          ? "absolute inset-0 bg-[radial-gradient(circle_at_90%_4%,rgba(251,146,60,0.28),transparent_58%)]"
          : "absolute inset-0 bg-[radial-gradient(circle_at_90%_4%,rgba(63,201,163,0.22),transparent_58%)]"
      }
    />
    {art === "orbit" ? (
      <CommunitySprigArt className="absolute -bottom-12 -right-10 h-40 w-40 text-white/10" />
    ) : (
      <CommunityRingArt className="absolute -bottom-14 -right-10 h-44 w-44 text-white/10" />
    )}
  </div>
);

export const CommunityDetailPage = () => {
  const { communityId } = useParams();
  const [page, setPage] = useState(1);
  const [postContent, setPostContent] = useState("");
  const [commentDrafts, setCommentDrafts] = useState({});
  const queryClient = useQueryClient();
  const { data: currentUser } = useCurrentUser();

  const communityQuery = useQuery({
    queryKey: ["community", communityId],
    queryFn: () => getCommunityById(communityId),
    enabled: Boolean(communityId),
  });

  const postsQuery = useQuery({
    queryKey: ["community-posts", communityId, page],
    queryFn: () => getCommunityPosts(communityId, { page, limit: 10 }),
    enabled: Boolean(communityId),
  });

  const community = communityQuery.data?.data;
  const currentUserId = userIdOf(currentUser?._id ?? currentUser?.id);
  // The API returns roles for the viewer and the full roster only to members;
  // scanning members is a fallback for a payload cached before that change.
  const member = community?.members?.find(
    (item) => userIdOf(item.userId) === currentUserId,
  );
  const isSiteAdmin = currentUser?.role === "admin";
  const isMember = Boolean(community?.viewerIsMember ?? member);
  const viewerRole = community?.viewerRole ?? member?.role ?? null;
  const canPost = isMember || isSiteAdmin;
  const canManageCommunity = isSiteAdmin || viewerRole === "admin";

  const invalidateCommunity = () => {
    queryClient.invalidateQueries({ queryKey: ["community", communityId] });
    queryClient.invalidateQueries({ queryKey: ["community-posts", communityId] });
  };

  const refreshCommunity = () =>
    queryClient.invalidateQueries({ queryKey: ["community", communityId] });

  const joinMutation = useMutation({
    mutationFn: () => joinCommunity(communityId),
    onSuccess: refreshCommunity,
  });
  const leaveMutation = useMutation({
    mutationFn: () => leaveCommunity(communityId),
    onSuccess: refreshCommunity,
  });

  // Writes are answered with a socket event that carries the changed post or
  // comment. Patch the cached feed with it instead of refetching every page.
  const patchFeeds = useCallback(
    (updater) => {
      queryClient.setQueriesData(
        { queryKey: ["community-posts", communityId] },
        (feed) => updater(feed),
      );
    },
    [queryClient, communityId],
  );

  const realtimeConnected = useCommunityRealtime({
    communityId,
    handlers: {
      "community:post:created": ({ post }) =>
        patchFeeds((feed) => applyPostCreated(feed, post)),
      "community:post:updated": (payload) =>
        patchFeeds((feed) => applyPostUpdated(feed, payload)),
      "community:post:deleted": (payload) =>
        patchFeeds((feed) => applyPostDeleted(feed, payload)),
      "community:post:liked": (payload) =>
        patchFeeds((feed) => applyPostLiked(feed, payload)),
      "community:comment:created": (payload) =>
        patchFeeds((feed) => applyCommentCreated(feed, payload)),
      "community:comment:deleted": (payload) =>
        patchFeeds((feed) => applyCommentDeleted(feed, payload)),
      "community:reply:created": (payload) =>
        patchFeeds((feed) => applyReplyCreated(feed, payload)),
      "community:member:changed": ({ memberCount }) => {
        queryClient.setQueryData(["community", communityId], (current) =>
          current?.data
            ? { ...current, data: { ...current.data, memberCount } }
            : current,
        );
      },
    },
    onReconnect: invalidateCommunity,
  });

  // Without a live socket the mutation response is not enough to merge into
  // the feed, so fall back to the previous refetch rather than showing stale
  // counts.
  const refreshIfOffline = () => {
    if (!realtimeConnected) invalidateCommunity();
  };

  const createPostMutation = useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      setPostContent("");
      refreshIfOffline();
    },
  });
  const likeMutation = useMutation({
    mutationFn: togglePostLike,
    onSuccess: refreshIfOffline,
  });
  const commentMutation = useMutation({
    mutationFn: addPostComment,
    onSuccess: (_response, variables) => {
      setCommentDrafts((drafts) => ({ ...drafts, [variables.postId]: "" }));
      refreshIfOffline();
    },
  });
  const deletePostMutation = useMutation({
    mutationFn: deletePost,
    onSuccess: refreshIfOffline,
  });

  if (communityQuery.isLoading) {
    return (
      <div className="pb-4" role="status">
        <div className="h-[176px] animate-pulse rounded-[14px] bg-forest-deep/90" />
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="h-44 animate-pulse rounded-[12px] bg-sage/70" />
          <div className="hidden h-56 animate-pulse rounded-[12px] bg-forest-deep/90 lg:block" />
        </div>
        <span className="sr-only">Loading community...</span>
      </div>
    );
  }

  if (communityQuery.isError || !community) {
    return (
      <div className="pb-4 py-6">
        <EmptyState
          tone="error"
          icon={RefreshCw}
          title="This community couldn't be loaded"
          description="It may have been removed, or the link is no longer valid."
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              {communityQuery.isError && (
                <Button
                  variant="secondary"
                  onClick={() => communityQuery.refetch()}
                >
                  Try again
                </Button>
              )}
              <Button as={Link} to="/communities" variant="ghost">
                Browse communities
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const feed = postsQuery.data?.data;
  const posts = feed?.posts || [];
  const totalPages = Math.ceil((feed?.total || 0) / (feed?.limit || 10));
  const memberCount =
    community.memberCount ?? community.members?.length ?? 0;
  const postTotal = feed?.total ?? posts.length;

  return (
    <div className="pb-4">
      {/* Dark room header with conversation art and join action */}
      <section className="relative overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgba(63,201,163,0.26),transparent_58%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_8%_100%,rgba(251,146,60,0.16),transparent_55%)]" />
          <ConversationArt className="absolute -right-4 -top-10 hidden h-72 w-80 text-white/10 lg:block" />
        </div>

        <div className="relative px-5 py-5 sm:px-7">
          <Link
            to="/communities"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-text-on-dark-secondary transition-colors hover:text-white"
          >
            ← All communities
          </Link>

          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11.5px] font-medium text-text-on-dark backdrop-blur">
                <Users
                  size={12}
                  aria-hidden="true"
                  className="text-primary-light"
                />
                {memberCount} {memberCount === 1 ? "member" : "members"}
              </span>

              <h1 className="mt-2.5 font-display text-[clamp(1.7rem,3vw,2.3rem)] font-bold leading-[1.1] tracking-[-0.035em] text-white">
                {community.name}
              </h1>

              <p className="mt-2 line-clamp-3 max-w-xl whitespace-pre-line text-[13.5px] leading-6 text-text-on-dark-secondary">
                {community.description}
              </p>
            </div>

            <div className="shrink-0 md:pb-0.5">
              {isMember ? (
                <Button
                  variant="onDark"
                  loading={leaveMutation.isPending}
                  onClick={() => leaveMutation.mutate()}
                >
                  Leave community
                </Button>
              ) : !isSiteAdmin ? (
                <Button
                  loading={joinMutation.isPending}
                  onClick={() => joinMutation.mutate()}
                >
                  Join community
                </Button>
              ) : null}
            </div>
          </div>

          {(joinMutation.isError || leaveMutation.isError) && (
            <p className="mt-3 text-[12.5px] text-rose-200" role="alert">
              {joinMutation.error?.response?.data?.message ||
                leaveMutation.error?.response?.data?.message ||
                "Your membership could not be updated."}
            </p>
          )}
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="min-w-0">
          {canPost ? (
            <Card>
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-primary-soft text-primary-strong">
                  <MessageSquare size={15} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-[15px] font-semibold tracking-[-0.02em]">
                    Start a discussion
                  </h2>
                  <p className="text-[12px] text-text-muted">
                    Share a question, an idea, or a learning milestone.
                  </p>
                </div>
              </div>

              <form
                className="mt-3.5"
                onSubmit={(event) => {
                  event.preventDefault();
                  createPostMutation.mutate({
                    communityId,
                    content: postContent,
                  });
                }}
              >
                <label className="sr-only" htmlFor="community-post-content">
                  Post content
                </label>

                <Textarea
                  id="community-post-content"
                  placeholder="Share a question, an idea, or a learning milestone..."
                  value={postContent}
                  onChange={(event) => setPostContent(event.target.value)}
                  rows={3}
                  maxLength={10000}
                  required
                />

                {createPostMutation.isError && (
                  <p className="mt-2 text-[13px] text-error" role="alert">
                    {createPostMutation.error?.response?.data?.message ||
                      "Your post could not be published."}
                  </p>
                )}

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-[12px] tabular-nums text-text-muted">
                    {postContent.length}/10000
                  </span>
                  <Button
                    loading={createPostMutation.isPending}
                    type="submit"
                    size="sm"
                  >
                    Publish post
                  </Button>
                </div>
              </form>
            </Card>
          ) : (
            <section className="relative overflow-hidden rounded-[12px] border border-line bg-forest-deep p-4 text-text-on-dark shadow-[var(--shadow-card)]">
              <DarkBackdrop art="orbit" />
              <p className="relative flex items-start gap-2 text-[13px] font-medium text-white">
                <CommunityLeaf
                  size={15}
                  className="mt-0.5 shrink-0 text-primary-light"
                />
                Join this community to start a discussion.
              </p>
              <p className="relative mt-1 pl-[23px] text-[12.5px] text-text-on-dark-secondary">
                You can read every public thread without joining.
              </p>
            </section>
          )}

          <div className="mt-6 flex items-end justify-between gap-3">
            <h2 className="flex items-center gap-1.5 font-display text-[17px] font-bold tracking-[-0.03em] text-text-primary">
              <CommunityLeaf size={15} className="shrink-0 text-primary" />
              Discussion
            </h2>
            {posts.length > 0 && (
              <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-[12px] text-text-muted">
                {postTotal} {postTotal === 1 ? "post" : "posts"}
              </span>
            )}
          </div>

          <div className="mt-3 space-y-3">
            {postsQuery.isLoading && (
              <div className="space-y-3" role="status">
                {[0, 1].map((item) => (
                  <div
                    key={item}
                    className="h-44 animate-pulse rounded-[14px] bg-forest-deep/90"
                  />
                ))}
                <span className="sr-only">Loading posts...</span>
              </div>
            )}

            {postsQuery.isError && (
              <EmptyState
                tone="error"
                icon={RefreshCw}
                title="Posts couldn't be loaded"
                description="The discussion feed did not respond."
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => postsQuery.refetch()}
                  >
                    Try again
                  </Button>
                }
              />
            )}

            {!postsQuery.isLoading &&
              !postsQuery.isError &&
              posts.length === 0 && (
                <EmptyState
                  icon={MessageSquare}
                  title="No discussions yet"
                  description="Be the first to post a question or share what you're working on."
                />
              )}

            {posts.map((post) => {
              const isAuthor = userIdOf(post.userId) === currentUserId;
              const canDelete = isAuthor || isSiteAdmin || canManageCommunity;
              const hasLiked = post.likes?.some(
                (likedBy) => userIdOf(likedBy) === currentUserId,
              );
              const comments = post.comments || [];

              return (
                <article
                  key={post._id}
                  className="relative overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]"
                >
                  <DarkBackdrop tone={post.isPinned ? "amber" : "emerald"} />

                  <div className="relative p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar
                          src={post.userId?.avatar}
                          name={post.userId?.fullname}
                          size="sm"
                          className="border border-white/25"
                        />

                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-white">
                            {post.userId?.fullname || "Community member"}
                          </p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-text-on-dark-muted">
                            {formatTimestamp(post.createdAt)}
                            {post.isPinned && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/30 bg-amber-300/15 px-1.5 py-px text-[10px] font-semibold text-amber-200">
                                <Pin size={9} aria-hidden="true" />
                                Pinned
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      {canDelete && (
                        <Button
                          variant="onDark"
                          size="sm"
                          iconLeft={Trash2}
                          className="shrink-0"
                          loading={
                            deletePostMutation.isPending &&
                            deletePostMutation.variables === post._id
                          }
                          onClick={() => {
                            if (window.confirm("Delete this post?")) {
                              deletePostMutation.mutate(post._id);
                            }
                          }}
                        >
                          Delete
                        </Button>
                      )}
                    </div>

                    <p className="mt-3 whitespace-pre-line text-[13.5px] leading-7 text-text-on-dark-secondary">
                      {post.content}
                    </p>

                    <div className="mt-3.5 flex items-center gap-2 border-t border-white/10 pt-3">
                      <button
                        type="button"
                        aria-pressed={Boolean(hasLiked)}
                        disabled={!canPost}
                        title={
                          canPost ? undefined : "Join the community to react"
                        }
                        onClick={() => likeMutation.mutate(post._id)}
                        className={[
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium backdrop-blur transition-colors",
                          hasLiked
                            ? "border-primary-light/50 bg-primary/25 text-white"
                            : "border-white/15 bg-white/10 text-text-on-dark hover:border-white/30 hover:bg-white/15",
                          canPost ? "" : "cursor-not-allowed opacity-60",
                        ].join(" ")}
                      >
                        <Heart
                          size={12}
                          strokeWidth={2}
                          fill={hasLiked ? "currentColor" : "none"}
                          aria-hidden="true"
                        />
                        {post.likeCount ?? post.likes?.length ?? 0}
                      </button>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[12px] text-text-on-dark-secondary">
                        <MessageSquare
                          size={12}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        {post.commentCount ?? comments.length}
                      </span>
                    </div>

                    {comments.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {comments.map((comment) => (
                          <li
                            key={comment._id}
                            className="rounded-[10px] border border-white/10 bg-white/[0.06] px-3 py-2 backdrop-blur-sm"
                          >
                            <p className="text-[12px] font-semibold text-white/90">
                              {comment.userId?.fullname || "Member"}
                            </p>
                            <p className="mt-0.5 whitespace-pre-line text-[12.5px] leading-6 text-text-on-dark-secondary">
                              {comment.content}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}

                    {canPost ? (
                      <form
                        className="mt-3 flex flex-col gap-2 sm:flex-row"
                        onSubmit={(event) => {
                          event.preventDefault();
                          commentMutation.mutate({
                            postId: post._id,
                            content: commentDrafts[post._id] || "",
                          });
                        }}
                      >
                        <label
                          className="sr-only"
                          htmlFor={`comment-${post._id}`}
                        >
                          Add a comment
                        </label>

                        <input
                          id={`comment-${post._id}`}
                          className="h-9 flex-1 rounded-full border border-white/15 bg-white/10 px-4 text-[13px] text-white backdrop-blur transition-colors placeholder:text-text-on-dark-muted focus:border-primary-light focus:outline-none focus:ring-2 focus:ring-primary-light/20"
                          placeholder="Add a comment"
                          value={commentDrafts[post._id] || ""}
                          onChange={(event) =>
                            setCommentDrafts((drafts) => ({
                              ...drafts,
                              [post._id]: event.target.value,
                            }))
                          }
                          maxLength={5000}
                          required
                        />

                        <Button
                          size="sm"
                          loading={
                            commentMutation.isPending &&
                            commentMutation.variables?.postId === post._id
                          }
                          type="submit"
                        >
                          Comment
                        </Button>
                      </form>
                    ) : (
                      <p className="mt-3 text-[12px] text-text-on-dark-muted">
                        Join the community to comment.
                      </p>
                    )}
                  </div>
                </article>
              );
            })}

            {(likeMutation.isError ||
              commentMutation.isError ||
              deletePostMutation.isError) && (
              <p className="text-[13px] text-error" role="alert">
                {likeMutation.error?.response?.data?.message ||
                  commentMutation.error?.response?.data?.message ||
                  deletePostMutation.error?.response?.data?.message ||
                  "The requested discussion action failed."}
              </p>
            )}
          </div>

          {totalPages > 1 && (
            <nav
              className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-4"
              aria-label="Discussion pages"
            >
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </Button>

              <Badge variant="outline" size="sm">
                Page {feed.page} of {totalPages}
              </Badge>

              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </nav>
          )}
        </div>

        <aside className="lg:sticky lg:top-4">
          <section className="relative overflow-hidden rounded-[12px] border border-line bg-forest-deep p-4 text-text-on-dark shadow-[var(--shadow-card)]">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgba(63,201,163,0.2),transparent_58%)]" />
              <CommunitySprigArt className="absolute -bottom-14 -right-12 h-40 w-40 text-white/10" />
            </div>

            <h2 className="relative flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] text-text-on-dark-secondary">
              <CommunityLeaf
                size={14}
                className="shrink-0 text-primary-light"
              />
              Room pulse
            </h2>

            <ul className="relative mt-3 space-y-1.5">
              <li className="flex items-center justify-between gap-3 rounded-[10px] border border-white/10 bg-white/[0.06] px-3 py-2 backdrop-blur-sm">
                <span className="flex items-center gap-2 text-[12px] text-text-on-dark-secondary">
                  <Users
                    size={13}
                    aria-hidden="true"
                    className="text-primary-light"
                  />
                  Members
                </span>
                <span className="text-[13px] font-semibold tabular-nums text-white">
                  {memberCount}
                </span>
              </li>

              <li className="flex items-center justify-between gap-3 rounded-[10px] border border-white/10 bg-white/[0.06] px-3 py-2 backdrop-blur-sm">
                <span className="flex items-center gap-2 text-[12px] text-text-on-dark-secondary">
                  <MessageSquare
                    size={13}
                    aria-hidden="true"
                    className="text-primary-light"
                  />
                  Posts
                </span>
                <span className="text-[13px] font-semibold tabular-nums text-white">
                  {postTotal}
                </span>
              </li>

              <li className="flex items-center justify-between gap-3 rounded-[10px] border border-white/10 bg-white/[0.06] px-3 py-2 backdrop-blur-sm">
                <span className="flex items-center gap-2 text-[12px] text-text-on-dark-secondary">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      realtimeConnected ? "bg-primary-light" : "bg-white/40"
                    }`}
                  />
                  Feed
                </span>
                <span className="text-[12.5px] font-semibold text-white">
                  {realtimeConnected ? "Live" : "Offline"}
                </span>
              </li>
            </ul>

            <p className="relative mt-3 text-[11.5px] leading-5 text-text-on-dark-muted">
              {isMember
                ? "Posts, comments and likes update live while you are here."
                : "Join the room to post, comment and react. Anyone signed in can read public threads."}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default CommunityDetailPage;
