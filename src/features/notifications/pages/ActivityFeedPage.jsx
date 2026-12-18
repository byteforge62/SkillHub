import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  Bell,
  CheckCheck,
  Heart,
  Link2,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";

import {
  getActivityFeed,
  useNotificationActions,
  useNotifications,
} from "../notificationClient";

const messageOf = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const iconFor = (type) => {
  if (type === "like") return Heart;
  if (type === "comment" || type === "reply") return MessageSquare;
  if (type === "resource_link_broken") return Link2;
  if (type === "login_attempt") return ShieldAlert;
  return Bell;
};

const timeAgo = (value) => {
  if (!value) return "";

  try {
    return formatDistanceToNow(new Date(value), { addSuffix: true });
  } catch {
    return "";
  }
};

export const ActivityFeedPage = () => {
  const notificationsQuery = useNotifications();
  const { markRead, markAllRead, markingAll } = useNotificationActions();

  const activityQuery = useQuery({
    queryKey: ["activities", "feed"],
    queryFn: () => getActivityFeed({ limit: 25 }),
    staleTime: 60 * 1000,
  });

  const notifications = notificationsQuery.notifications;
  const activities = activityQuery.data?.data || [];

  return (
    <div>
      <PageHeader
        title="Activity"
        description="Every reply, upvote and broken link that concerns your work, plus what the rest of SkillHub has been doing."
        action={
          <Button
            variant="secondary"
            size="sm"
            iconLeft={CheckCheck}
            disabled={notificationsQuery.unreadCount === 0}
            loading={markingAll}
            onClick={() => markAllRead()}
          >
            Mark all read
          </Button>
        }
      />

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[14px] font-semibold tracking-[-0.02em]">
              Your notifications
            </h2>
            {notificationsQuery.unreadCount > 0 && (
                              <Badge variant="sage" size="sm">
                {notificationsQuery.unreadCount} unread
              </Badge>
            )}
          </div>

          <div className="mt-4">
            {notificationsQuery.isLoading && (
              <div className="space-y-2" role="status">
                {[0, 1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-16 rounded-[10px]" />
                ))}
                <span className="sr-only">Loading notifications…</span>
              </div>
            )}

            {notificationsQuery.isError && (
              <div>
                <p className="text-[13px] leading-6 text-error" role="alert">
                  {messageOf(
                    notificationsQuery.error,
                    "Notifications could not be loaded.",
                  )}
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                  iconLeft={RefreshCw}
                  onClick={() => notificationsQuery.refetch()}
                >
                  Try again
                </Button>
              </div>
            )}

            {!notificationsQuery.isLoading &&
              !notificationsQuery.isError &&
              notifications.length === 0 && (
                <p className="rounded-[10px] bg-background p-3 text-[13px] leading-6 text-text-muted">
                  Nothing yet. When someone upvotes your post, asks a doubt or a
                  link you shared breaks, it appears here.
                </p>
              )}

            {notifications.length > 0 && (
              <ul className="space-y-2">
                {notifications.map((notification) => {
                  const Icon = iconFor(notification.type);
                  const unread = !notification.read;

                  const body = (
                    <>
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage/70 text-primary-strong">
                        <Icon size={14} aria-hidden="true" />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-3">
                          <span className="text-[13px] leading-5 text-text-primary">
                            {notification.message}
                          </span>
                          {unread && (
                            <span
                              aria-label="Unread"
                              className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"
                            />
                          )}
                        </span>

                        <span className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-text-muted">
                          <span>{timeAgo(notification.createdAt)}</span>
                          {notification.actorId?.fullname && (
                            <span>by {notification.actorId.fullname}</span>
                          )}
                        </span>
                      </span>
                    </>
                  );

                  const className = `flex items-start gap-3 rounded-[10px] border px-3 py-2.5 transition-colors ${
                    unread
                      ? "border-primary/20 bg-mint/40 hover:bg-mint/60"
                      : "border-line hover:bg-sage/40"
                  }`;

                  return (
                    <li key={notification._id}>
                      {notification.link ? (
                        <Link
                          to={notification.link}
                          className={className}
                          onClick={() => unread && markRead(notification._id)}
                        >
                          {body}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className={`${className} w-full text-left`}
                          onClick={() => unread && markRead(notification._id)}
                        >
                          {body}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[14px] font-semibold tracking-[-0.02em]">
              Around SkillHub
            </h2>
            {activityQuery.isFetching && !activityQuery.isLoading && (
              <span className="text-[11.5px] text-text-muted">Refreshing…</span>
            )}
          </div>

          <div className="mt-4">
            {activityQuery.isLoading && (
              <div className="space-y-2" role="status">
                {[0, 1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-12 rounded-[10px]" />
                ))}
                <span className="sr-only">Loading platform activity…</span>
              </div>
            )}

            {activityQuery.isError && (
              <div>
                <p className="text-[13px] leading-6 text-error" role="alert">
                  {messageOf(
                    activityQuery.error,
                    "The activity feed could not be loaded.",
                  )}
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                  iconLeft={RefreshCw}
                  onClick={() => activityQuery.refetch()}
                >
                  Try again
                </Button>
              </div>
            )}

            {!activityQuery.isLoading &&
              !activityQuery.isError &&
              activities.length === 0 && (
                <p className="rounded-[10px] bg-background p-3 text-[13px] leading-6 text-text-muted">
                  No public activity yet. Enrolling in a course or posting in a
                  community will show up here.
                </p>
              )}

            {activities.length > 0 && (
              <ul className="space-y-3">
                {activities.map((activity) => (
                  <li key={activity._id} className="flex items-start gap-2.5">
                    <Avatar
                      src={activity.userId?.avatar}
                      name={activity.userId?.fullname}
                      size="sm"
                    />

                    <div className="min-w-0">
                      <p className="text-[12.5px] leading-5 text-text-primary">
                        <span className="font-medium">
                          {activity.userId?.fullname || "A learner"}
                        </span>{" "}
                        {String(activity.message || activity.action || "")
                          .replace(/^User /, "")
                          .replace(/^You /, "")}
                      </p>
                      <p className="text-[11.5px] text-text-muted">
                        {timeAgo(activity.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ActivityFeedPage;
