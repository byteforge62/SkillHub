import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  Users,
  Wrench,
  X,
} from "lucide-react";

import Logo from "@/components/ui/Logo";
import Avatar from "@/components/ui/Avatar";
import SearchDialog from "@/components/ui/SearchDialog";
import { cn } from "@/lib/cn";
import { dropdownMotion } from "@/lib/motion";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser";
import useLogout from "@/features/auth/hooks/useLogout";
import toolRegistry from "@/features/tools/toolRegistry";

const menus = {
  Learn: [
    {
      label: "Course catalog",
      description: "Structured courses with lessons and quizzes",
      to: "/courses",
      icon: BookOpen,
    },
    {
      label: "My learning",
      description: "Courses you are enrolled in",
      to: "/learning",
      icon: LayoutDashboard,
    },
    {
      label: "Events",
      description: "Scheduled workshops with a host",
      to: "/events",
      icon: CalendarDays,
    },
  ],
  Explore: [
    {
      label: "Developer tools",
      description: "Utilities that run in the browser",
      to: "/tools",
      icon: Wrench,
    },
    {
      label: "Communities",
      description: "Discussion rooms for each discipline",
      to: "/communities",
      icon: Users,
    },
    {
      label: "Dashboard",
      description: "Your progress and next lesson",
      to: "/dashboard",
      icon: LayoutDashboard,
    },
  ],
};

const navTriggerClass =
  "inline-flex h-9 items-center gap-1.5 rounded-[6px] px-2.5 text-[13.5px] font-medium text-text-secondary transition-colors hover:bg-sage hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30";

const isActive = (pathname, to) =>
  pathname === to || (to !== "/" && pathname.startsWith(`${to}/`));

const groupActive = (pathname, items) =>
  items.some((item) => isActive(pathname, item.to));

export const SiteHeader = () => {
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const headerRef = useRef(null);

  const { data: user } = useCurrentUser();
  const logoutMutation = useLogout();

  const isAuthenticated = Boolean(user);

  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
    setUserMenuOpen(false);
  };

  // Close menus when the route changes. Adjusting state while rendering the
  // changed value avoids a second render pass just to reset the popovers.
  const [lastPathname, setLastPathname] = useState(location.pathname);

  if (location.pathname !== lastPathname) {
    setLastPathname(location.pathname);
    setOpenMenu(null);
    setMobileOpen(false);
    setUserMenuOpen(false);
  }

  useEffect(() => {
    const onPointerDown = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        closeAll();
      }
    };

    const onKeyDown = (event) => {
      if (event.key === "Escape") closeAll();

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((current) => !current);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const searchItems = useMemo(
    () => [
      ...Object.values(menus)
        .flat()
        .map((item) => ({ ...item, group: "Pages" })),
      {
        label: "Profile",
        description: "Your public profile",
        to: "/profile",
        group: "Pages",
        icon: User,
      },
      ...toolRegistry.map((tool) => ({
        label: tool.name,
        description: tool.description,
        group: "Tools",
        to: `/tools/${tool.id}`,
        icon: Wrench,
        keywords: [...tool.usefulFor, tool.category],
      })),
    ],
    [],
  );

  const handleLogout = () => {
    closeAll();
    logoutMutation.mutate();
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b border-line bg-surface shadow-[var(--shadow-xs)]"
    >
      <div className="container-wide">
        <div className="flex h-16 items-center gap-2">
          <Link
            to="/"
            aria-label="SkillHub home"
            onClick={closeAll}
            className="flex shrink-0 items-center rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
          >
            <Logo markClassName="h-8 w-8" />
          </Link>

          <span
            className="mx-2 hidden h-5 w-px bg-line lg:block"
            aria-hidden="true"
          />

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {Object.entries(menus).map(([label, items]) => (
              <div key={label} className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === label}
                  aria-haspopup="true"
                  onClick={() =>
                    setOpenMenu((current) => (current === label ? null : label))
                  }
                  className={cn(
                    navTriggerClass,
                    (openMenu === label ||
                      groupActive(location.pathname, items)) &&
                      "bg-mint/70 text-primary-strong",
                  )}
                >
                  {label}
                  <ChevronDown
                    size={13}
                    strokeWidth={2}
                    aria-hidden="true"
                    className={cn(
                      "text-text-muted transition-transform duration-150",
                      openMenu === label && "rotate-180",
                    )}
                  />
                </button>

                <AnimatePresence>
                  {openMenu === label && (
                    <motion.div
                      variants={dropdownMotion}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="absolute left-0 top-full z-50 mt-2 w-[286px] overflow-hidden rounded-[12px] border border-line bg-surface p-1.5 shadow-[var(--shadow-lg)]"
                    >
                      {items.map((item) => {
                        const Icon = item.icon;

                        return (
                          <Link
                            key={item.label}
                            to={item.to}
                            onClick={closeAll}
                            className="flex items-start gap-2.5 rounded-[8px] px-2.5 py-2 transition-colors hover:bg-mint-soft"
                          >
                            <Icon
                              size={15}
                              strokeWidth={1.8}
                              aria-hidden="true"
                              className="mt-0.5 shrink-0 text-text-muted"
                            />

                            <span className="min-w-0">
                              <span className="block text-[13.5px] font-medium text-text-primary">
                                {item.label}
                              </span>
                              <span className="mt-0.5 block text-[12.5px] leading-5 text-text-muted">
                                {item.description}
                              </span>
                            </span>
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}

            <Link
              to="/tools"
              onClick={closeAll}
              className={cn(
                navTriggerClass,
                isActive(location.pathname, "/tools") &&
                  "bg-mint/70 text-primary-strong",
              )}
            >
              Tools
            </Link>

            <Link
              to="/docs"
              onClick={closeAll}
              className={cn(
                navTriggerClass,
                isActive(location.pathname, "/docs") &&
                  "bg-mint/70 text-primary-strong",
              )}
            >
              Documentation
            </Link>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search SkillHub"
              className="flex h-9 items-center gap-2 rounded-[6px] px-2 text-text-secondary transition-colors hover:bg-sage hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:border sm:border-line"
            >
              <Search size={16} strokeWidth={1.9} aria-hidden="true" />
              <span className="hidden text-[13px] font-medium xl:block">
                Search
              </span>
              <kbd className="hidden rounded-[4px] border border-line bg-canvas px-1 py-0.5 text-[10.5px] text-text-muted xl:block">
                ⌘K
              </kbd>
            </button>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((current) => !current)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="true"
                  aria-label="Account menu"
                  className="flex items-center gap-1.5 rounded-[6px] py-1 pl-1 pr-1.5 transition-colors hover:bg-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <Avatar
                    src={user?.avatar}
                    name={user?.fullname}
                    email={user?.email}
                    size="sm"
                  />
                  <ChevronDown size={13} className="text-text-muted" aria-hidden="true" />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      variants={dropdownMotion}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="absolute right-0 top-full z-50 mt-2 w-[236px] overflow-hidden rounded-[12px] border border-line bg-surface p-1.5 shadow-[var(--shadow-lg)]"
                    >
                      <div className="px-2.5 pb-2 pt-1.5">
                        <p className="truncate text-[13px] font-semibold text-text-primary">
                          {user?.fullname || "SkillHub member"}
                        </p>
                        <p className="truncate text-[12px] text-text-muted">
                          {user?.email}
                        </p>
                      </div>

                      <div className="mb-1 h-px bg-border-subtle" />

                      {[
                        { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
                        { label: "My learning", to: "/learning", icon: BookOpen },
                        { label: "Profile", to: "/profile", icon: User },
                        { label: "Settings", to: "/profile/settings", icon: Settings },
                        { label: "Documentation", to: "/docs", icon: BookOpen },
                      ].map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={closeAll}
                          className="flex items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-[13px] text-text-secondary transition-colors hover:bg-sage hover:text-text-primary"
                        >
                          <item.icon size={15} strokeWidth={1.8} aria-hidden="true" />
                          {item.label}
                        </Link>
                      ))}

                      <div className="my-1 h-px bg-border-subtle" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={logoutMutation.isPending}
                        className="flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-left text-[13px] text-text-secondary transition-colors hover:bg-error-soft hover:text-error disabled:opacity-60"
                      >
                        <LogOut size={15} strokeWidth={1.8} aria-hidden="true" />
                        {logoutMutation.isPending ? "Signing out..." : "Sign out"}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/login"
                  onClick={closeAll}
                  className="hidden h-9 items-center rounded-[8px] px-3 text-[13.5px] font-medium text-text-secondary transition-colors hover:bg-mint-soft hover:text-text-primary sm:inline-flex"
                >
                  Sign in
                </Link>

                <Link
                  to="/register"
                  onClick={closeAll}
                  className="group inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-primary px-3.5 text-[13.5px] font-medium text-on-primary shadow-[var(--shadow-xs)] transition-[background-color,box-shadow] hover:bg-primary-hover hover:shadow-[var(--shadow-brand)]"
                >
                  Create account
                  <ArrowRight
                    size={14}
                    strokeWidth={2}
                    className={cn(
                      "transition-transform",
                      !prefersReduced && "group-hover:translate-x-0.5",
                    )}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileOpen((current) => !current);
                setOpenMenu(null);
                setUserMenuOpen(false);
              }}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="ml-0.5 flex h-9 w-9 items-center justify-center rounded-[6px] border border-line text-text-primary transition-colors hover:bg-sage lg:hidden"
            >
              {mobileOpen ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
            className="overflow-hidden border-t border-line bg-surface lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="container-wide py-3">
              {Object.entries(menus).map(([label, items]) => (
                <div key={label} className="py-1">
                  <p className="px-1 py-1 text-[12px] text-text-muted">{label}</p>
                  {items.map((item) => (
                    <Link
                      key={`${label}-${item.to}`}
                      to={item.to}
                      onClick={closeAll}
                      className="flex items-center gap-2.5 rounded-[6px] px-1 py-2 text-[13.5px] font-medium text-text-secondary transition-colors hover:bg-sage hover:text-text-primary"
                    >
                      <item.icon size={15} strokeWidth={1.8} aria-hidden="true" />
                      {item.label}
                    </Link>
                  ))}
                </div>
              ))}

              <div className="py-1">
                <p className="px-1 py-1 text-[12px] text-text-muted">Help</p>
                <Link
                  to="/docs"
                  onClick={closeAll}
                  className="flex items-center gap-2.5 rounded-[6px] px-1 py-2 text-[13.5px] font-medium text-text-secondary transition-colors hover:bg-sage hover:text-text-primary"
                >
                  <BookOpen size={15} strokeWidth={1.8} aria-hidden="true" />
                  Documentation
                </Link>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setSearchOpen(true);
                  }}
                  className="flex h-10 items-center justify-center gap-2 rounded-[8px] border border-line text-[13px] font-medium text-text-primary"
                >
                  <Search size={15} aria-hidden="true" />
                  Search
                </button>

                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    onClick={closeAll}
                    className="flex h-10 items-center justify-center rounded-[8px] bg-primary text-[13px] font-semibold text-on-primary"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    to="/register"
                    onClick={closeAll}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-[8px] bg-primary text-[13px] font-semibold text-on-primary"
                  >
                    Create account
                  </Link>
                )}
              </div>

              {!isAuthenticated && (
                <Link
                  to="/login"
                  onClick={closeAll}
                  className="mt-2 flex h-10 items-center justify-center rounded-[8px] border border-line text-[13px] font-medium text-text-primary"
                >
                  Sign in
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        items={searchItems}
      />
    </header>
  );
};

export default SiteHeader;
