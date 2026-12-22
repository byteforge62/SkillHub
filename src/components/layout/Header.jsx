import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import {
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  GraduationCap,
  LogOut,
  Menu,
  Search,
  Settings,
  Sparkles,
  User,
  Users,
  Wrench,
} from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import SearchDialog from "@/components/ui/SearchDialog";
import Skeleton from "@/components/ui/Skeleton";
import { dropdownMotion } from "@/lib/motion";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser";
import useLogout from "@/features/auth/hooks/useLogout";
import {
  useNotificationActions,
  useNotifications,
} from "@/features/notifications/notificationClient";
import toolRegistry from "@/features/tools/toolRegistry";
import useCourses from "@/features/courses/hooks/useCourses";

const TITLES = {
  "/dashboard": "Workspace",
  "/learning": "My learning",
  "/courses": "Course catalog",
  "/communities": "Communities",
  "/events": "Events",
  "/events/manage": "Manage events",
  "/tools": "Developer tools",
  "/profile": "Profile",
  "/profile/edit": "Edit profile",
  "/profile/settings": "Settings",
  "/rooms": "Study rooms",
  "/skills": "Skill paths",
  "/activity": "Activity",
  "/studio": "Creator studio",
  "/studio/new": "New course",
};

const titleFor = (pathname) => {
  if (TITLES[pathname]) return TITLES[pathname];
  if (pathname.startsWith("/courses/")) return "Course";
  if (pathname.startsWith("/learning/")) return "Lesson workspace";
  if (pathname.startsWith("/events/")) return "Event";
  if (pathname.startsWith("/tools/")) return "Tool";
  if (pathname.startsWith("/communities/")) return "Community";
  if (pathname.startsWith("/rooms/")) return "Study room";
  if (pathname.startsWith("/studio/")) return "Course studio";
  return "Workspace";
};

const timeAgo = (value) => {
  if (!value) return "";

  try {
    return formatDistanceToNow(new Date(value), { addSuffix: true });
  } catch {
    return "";
  }
};

export const Header = ({ onMenuClick }) => {
  const location = useLocation();
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogout();
  const {
    notifications,
    unreadCount,
    isLoading: notificationsLoading,
    isError: notificationsError,
    error: notificationsLoadError,
    refetch: refetchNotifications,
  } = useNotifications();
  const { markRead, markAllRead, markingAll } = useNotificationActions();
  const coursesQuery = useCourses({ page: 1, limit: 50 });

  const [searchOpen, setSearchOpen] = useState(false);
  // A popover remembers the screen that opened it, so navigating away closes
  // it without a second piece of state or a setState inside an effect.
  const [popover, setPopover] = useState(null);
  const activePopover =
    popover && popover.pathname === location.pathname ? popover.name : null;
  const headerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setPopover(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setPopover(null);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const openSearch = () => setSearchOpen(true);
    window.addEventListener("skillhub:open-search", openSearch);
    return () => window.removeEventListener("skillhub:open-search", openSearch);
  }, []);

  const searchItems = useMemo(
    () => {
      const courses = coursesQuery.data?.data?.courses ?? [];
      const categoryOf = (course) =>
        typeof course.category === "object"
          ? course.category?.name
          : course.category;

      const courseItems = courses.map((course) => ({
        label: course.title,
        to: `/courses/${course._id}`,
        group: "Courses",
        description:
          [categoryOf(course), course.level, course.createdBy?.fullname]
            .filter(Boolean)
            .join(" · ") || "Course",
        keywords: [
          course.description,
          ...(Array.isArray(course.tags) ? course.tags : []),
        ].filter(Boolean),
        icon: GraduationCap,
      }));

      return [
      ...courseItems,
      { label: "Dashboard", to: "/dashboard", group: "Pages", description: "Your learning overview", icon: BookOpen },
      { label: "My learning", to: "/learning", group: "Pages", description: "Enrolled courses", icon: GraduationCap },
      { label: "Course catalog", to: "/courses", group: "Pages", description: "Browse all courses", icon: Sparkles },
      { label: "Communities", to: "/communities", group: "Pages", description: "Discussion rooms", icon: Users },
      { label: "Study rooms", to: "/rooms", group: "Pages", description: "Live shared notes", icon: Users },
      { label: "Skill paths", to: "/skills", group: "Pages", description: "Prerequisite graph", icon: Sparkles },
      { label: "Activity", to: "/activity", group: "Pages", description: "Notifications and recent activity", icon: Bell },
      { label: "Events", to: "/events", group: "Pages", description: "Upcoming workshops", icon: CalendarDays },
      { label: "Profile", to: "/profile", group: "Pages", description: "Your public profile", icon: User },
      { label: "Settings", to: "/profile/settings", group: "Pages", description: "Preferences", icon: Settings },
      ...toolRegistry.map((tool) => ({
        label: tool.name,
        to: `/tools/${tool.slug || tool.id || ""}`,
        group: "Tools",
        description: tool.description,
        icon: Wrench,
      })),
      ];
    },
    [coursesQuery.data],
  );

  const togglePopover = (name) => {
    setPopover((current) =>
      current?.name === name && current.pathname === location.pathname
        ? null
        : { name, pathname: location.pathname },
    );
  };

  const closePopover = () => setPopover(null);
  const recentNotifications = notifications.slice(0, 5);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 border-b border-line bg-surface shadow-[var(--shadow-xs)]"
    >
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={onMenuClick}
            className="-ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-sage hover:text-text-primary lg:hidden"
          >
            <Menu size={18} aria-hidden="true" />
          </button>

          <h1 className="truncate text-[14px] font-semibold tracking-[-0.01em] text-text-primary">
            {titleFor(location.pathname)}
          </h1>
        </div>

        <div className="hidden flex-1 justify-center md:flex">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="group flex h-9 w-full max-w-[380px] items-center justify-between gap-3 rounded-[10px] border border-line bg-background-subtle px-3 text-[13px] text-text-muted transition-colors hover:border-border-strong hover:bg-surface hover:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Search size={15} className="shrink-0" aria-hidden="true" />
              <span className="truncate">Search courses, tools, events…</span>
            </span>
            <kbd className="shrink-0 rounded-[5px] border border-line bg-surface px-1.5 py-0.5 text-[10.5px] font-medium text-text-muted">
              ⌘K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="flex h-8 w-8 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-sage hover:text-text-primary md:hidden"
          >
            <Search size={17} strokeWidth={1.9} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => togglePopover("notifications")}
            aria-expanded={activePopover === "notifications"}
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            className={`relative flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
              activePopover === "notifications"
                ? "bg-sage text-primary-strong"
                : "text-text-secondary hover:bg-sage hover:text-text-primary"
            }`}
          >
            <Bell size={17} aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-on-primary">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => togglePopover("account")}
            aria-expanded={activePopover === "account"}
            aria-haspopup="true"
            aria-label="Account menu"
            className={`ml-1 flex items-center gap-2 rounded-[8px] py-1 pl-1.5 pr-1 transition-colors ${
              activePopover === "account" ? "bg-sage" : "hover:bg-sage"
            }`}
          >
            <span className="hidden max-w-[140px] truncate text-[13px] font-medium text-text-secondary sm:block">
              {user?.fullname || "Member"}
            </span>

            <Avatar
              src={user?.avatar}
              name={user?.fullname}
              email={user?.email}
              size="sm"
            />

            <ChevronDown
              size={13}
              className={`hidden text-text-muted transition-transform duration-150 sm:block ${
                activePopover === "account" ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        <AnimatePresence>
          {activePopover === "notifications" && (
            <motion.div
              variants={dropdownMotion}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute right-4 top-full z-50 mt-2 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[12px] border border-line bg-surface shadow-[var(--shadow-lg)]"
            >
              <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
                <p className="text-[13px] font-semibold text-text-primary">
                  Notifications
                </p>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllRead()}
                    disabled={markingAll}
                    className="text-[12px] font-medium text-primary-strong hover:underline disabled:opacity-60"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-[360px] overflow-y-auto">
                {notificationsLoading && (
                  <div className="space-y-2 p-3" role="status">
                    {[0, 1, 2].map((item) => (
                      <Skeleton key={item} className="h-12 rounded-[8px]" />
                    ))}
                    <span className="sr-only">Loading notifications…</span>
                  </div>
                )}

                {notificationsError && (
                  <div className="p-3">
                    <p className="text-[12.5px] leading-5 text-error" role="alert">
                      {notificationsLoadError?.response?.data?.message ||
                        "Notifications could not be loaded."}
                    </p>
                    <button
                      type="button"
                      onClick={() => refetchNotifications()}
                      className="mt-2 text-[12px] font-medium text-primary-strong hover:underline"
                    >
                      Try again
                    </button>
                  </div>
                )}

                {!notificationsLoading &&
                  !notificationsError &&
                  recentNotifications.length === 0 && (
                    <p className="px-4 py-8 text-center text-[13px] text-text-muted">
                      You&apos;re all caught up
                    </p>
                  )}

                {recentNotifications.length > 0 && (
                  <ul>
                    {recentNotifications.map((notification) => {
                      const content = (
                        <>
                          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage/70 text-primary-strong">
                            <Bell size={12} aria-hidden="true" />
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="block text-[12.5px] leading-5 text-text-primary">
                              {notification.message}
                            </span>
                            <span className="mt-0.5 block text-[11.5px] text-text-muted">
                              {timeAgo(notification.createdAt)}
                            </span>
                          </span>

                          {!notification.read && (
                            <span
                              aria-label="Unread"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                            />
                          )}
                        </>
                      );

                      const className = `flex items-start gap-2.5 px-4 py-2.5 transition-colors hover:bg-sage/60 ${
                        notification.read ? "" : "bg-mint/30"
                      }`;

                      return (
                        <li key={notification._id}>
                          {notification.link ? (
                            <Link
                              to={notification.link}
                              onClick={() => {
                                if (!notification.read) markRead(notification._id);
                                closePopover();
                              }}
                              className={className}
                            >
                              {content}
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                if (!notification.read) markRead(notification._id);
                              }}
                              className={`${className} w-full text-left`}
                            >
                              {content}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="h-px bg-border-subtle" />

              <Link
                to="/activity"
                onClick={closePopover}
                className="block px-4 py-2.5 text-[13px] font-medium text-primary-strong transition-colors hover:bg-sage/60"
              >
                View all activity
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {activePopover === "account" && (
            <motion.div
              variants={dropdownMotion}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute right-4 top-full z-50 mt-2 w-[232px] overflow-hidden rounded-[12px] border border-line bg-surface shadow-[var(--shadow-lg)]"
            >
              <div className="px-4 py-3">
                <p className="truncate text-[13px] font-semibold text-text-primary">
                  {user?.fullname || "SkillHub member"}
                </p>
                <p className="truncate text-[12px] text-text-muted">
                  {user?.email}
                </p>
              </div>

              <div className="h-px bg-border-subtle" />

              <div className="p-1.5">
                <Link
                  to="/profile"
                  onClick={closePopover}
                  className="flex items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-[13px] text-text-secondary transition-colors hover:bg-sage hover:text-text-primary"
                >
                  <User size={15} aria-hidden="true" />
                  Profile
                </Link>

                <Link
                  to="/activity"
                  onClick={closePopover}
                  className="flex items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-[13px] text-text-secondary transition-colors hover:bg-sage hover:text-text-primary"
                >
                  <Bell size={15} aria-hidden="true" />
                  Activity
                </Link>

                <Link
                  to="/profile/settings"
                  onClick={closePopover}
                  className="flex items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-[13px] text-text-secondary transition-colors hover:bg-sage hover:text-text-primary"
                >
                  <Settings size={15} aria-hidden="true" />
                  Settings
                </Link>

                <Link
                  to="/docs"
                  onClick={closePopover}
                  className="flex items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-[13px] text-text-secondary transition-colors hover:bg-sage hover:text-text-primary"
                >
                  <BookOpen size={15} aria-hidden="true" />
                  Documentation
                </Link>
              </div>

              <div className="h-px bg-border-subtle" />

              <div className="p-1.5">
                <button
                  type="button"
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                  className="flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-left text-[13px] text-text-secondary transition-colors hover:bg-error-soft hover:text-error disabled:opacity-60"
                >
                  <LogOut size={15} aria-hidden="true" />
                  {logoutMutation.isPending ? "Signing out..." : "Sign out"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        items={searchItems}
      />
    </header>
  );
};

export default Header;
