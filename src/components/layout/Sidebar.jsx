import { Link, NavLink } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  LayoutDashboard,
  Library,
  Network,
  NotebookPen,
  PenLine,
  Search,
  Settings,
  User,
  Users,
  Wrench,
  X,
} from "lucide-react";

import Logo from "@/components/ui/Logo";
import { usePreferences } from "@/app/providers/usePreferences";
import { cn } from "@/lib/cn";

const groups = [
  {
    label: "Workspace",
    items: [
      { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, end: true },
      { label: "My learning", to: "/learning", icon: BookOpen },
      { label: "Courses", to: "/courses", icon: GraduationCap },
      { label: "Search", to: "/search", icon: Search },
      { label: "Creator studio", to: "/studio", icon: PenLine },
    ],
  },
  {
    label: "Discover",
    items: [
      { label: "Resources", to: "/resources", icon: Library },
      { label: "Communities", to: "/communities", icon: Users },
      { label: "Study rooms", to: "/rooms", icon: NotebookPen },
      { label: "Skill paths", to: "/skills", icon: Network },
      { label: "Events", to: "/events", icon: CalendarDays },
      { label: "Tools", to: "/tools", icon: Wrench },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Profile", to: "/profile", icon: User, end: true },
      { label: "Settings", to: "/profile/settings", icon: Settings },
    ],
  },
];

/**
 * Workspace navigation. A flat surface with a hairline edge and a brand rule on
 * the active row — no floating card, no icon tiles, no gradient promo blocks.
 */
export const Sidebar = ({ open = false, onClose }) => {
  const { settings, updateSetting } = usePreferences();
  const compact = Boolean(settings.sidebarCompact);

  return (
  <>
    {open && (
      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-forest-deep/45 lg:hidden"
      />
    )}

    <aside
      className={cn(
        "app-sidebar fixed inset-y-0 left-0 z-50 w-[248px] border-r border-line bg-surface transition-transform duration-200 ease-out lg:translate-x-0",
        open
          ? "visible translate-x-0"
          : "invisible -translate-x-full lg:visible lg:translate-x-0",
      )}
    >
      <button
        type="button"
        onClick={() => updateSetting("sidebarCompact", !compact)}
        aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!compact}
        title={compact ? "Expand sidebar" : "Collapse sidebar"}
        className="absolute -right-3 top-5 z-10 hidden h-6 w-6 items-center justify-center rounded-full border border-line bg-surface text-text-muted shadow-[var(--shadow-xs)] transition-colors hover:bg-sage hover:text-primary-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:flex"
      >
        {compact ? (
          <ChevronRight size={13} aria-hidden="true" />
        ) : (
          <ChevronLeft size={13} aria-hidden="true" />
        )}
      </button>

      <div className="flex h-16 items-center justify-between border-b border-line px-5">
        <Link
          to="/"
          aria-label="SkillHub home"
          className="rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <Logo markClassName="h-7 w-7" showWordmark={!compact} />
        </Link>

        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-sage hover:text-text-primary lg:hidden"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label="Workspace navigation"
        className="h-[calc(100%-8.5rem)] overflow-y-auto px-3 pb-4 pt-4"
      >
        {groups.map((group) => (
          <div key={group.label} className="mb-6">
            <p className="sidebar-section-label px-2.5 pb-2 text-[12px] font-medium text-text-muted">
              {group.label}
            </p>

            <ul className="space-y-px">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      title={compact ? item.label : undefined}
                      onClick={onClose}
                      className={({ isActive }) =>
                        cn(
                          "group relative flex items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13.5px] transition-colors",
                          isActive
                            ? "bg-mint/70 font-semibold text-primary-strong"
                            : "font-medium text-text-secondary hover:bg-sage/70 hover:text-text-primary",
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-y-1.5 left-0 w-[2px] rounded-full bg-primary"
                            />
                          )}

                          <Icon
                            size={16}
                            strokeWidth={isActive ? 2.1 : 1.8}
                            aria-hidden="true"
                            className={cn(
                              "shrink-0",
                              isActive ? "text-primary-strong" : "text-text-muted",
                            )}
                          />

                          <span className="sidebar-label">{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="sidebar-footer absolute inset-x-0 bottom-0 border-t border-line bg-surface px-3 py-3">
        <Link
          to="/tools"
          onClick={onClose}
          className="flex items-center justify-between rounded-[8px] px-2.5 py-2 text-[13px] font-medium text-text-secondary transition-colors hover:bg-sage/70 hover:text-text-primary"
        >
          Practice with a tool
          <ArrowUpRight size={13} aria-hidden="true" className="text-text-muted" />
        </Link>

        <Link
          to="/"
          onClick={onClose}
          className="mt-0.5 flex items-center justify-between rounded-[8px] px-2.5 py-2 text-[13px] text-text-muted transition-colors hover:bg-sage/70 hover:text-text-primary"
        >
          Back to public site
          <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </aside>
  </>
  );
};

export default Sidebar;
