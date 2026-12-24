import { NavLink, Outlet } from "react-router-dom";

export const AdminLayout = () => {
  return (
    <div className="mx-auto max-w-7xl px-6 py-6">
      <nav
        className="mb-7 inline-flex flex-wrap items-center gap-0.5 rounded-[10px] border border-line bg-surface p-0.5"
        aria-label="Admin navigation"
      >
        {[
          { label: "Overview", to: "/admin", end: true },
          { label: "Reports", to: "/admin/reports" },
        ].map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              [
                "rounded-[8px] px-3.5 py-2 text-[13px] font-medium transition-colors",
                isActive
                  ? "bg-mint font-semibold text-primary-strong shadow-[inset_0_0_0_1px_rgba(11,107,82,0.10)]"
                  : "text-text-secondary hover:bg-sage/70 hover:text-text-primary",
              ].join(" ")
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
};
