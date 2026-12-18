import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import ErrorBoundary from "@/components/ui/ErrorBoundary";
import { cn } from "@/lib/cn";
import useNotificationRealtime from "@/features/notifications/notificationClient";

export const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const isDashboard = pathname === "/dashboard";
  const isWide =
    isDashboard ||
    pathname === "/learning" ||
    pathname === "/courses" ||
    pathname === "/search" ||
    pathname === "/studio";

  // One socket for the signed-in user's notification room, mounted once for
  // the whole workspace so the bell updates on every page.
  useNotificationRealtime();

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-main min-h-screen lg:pl-[248px]">
        {/* The dashboard uses its own compact top strip so the whole view fits. */}
        {!isDashboard && (
          <Header onMenuClick={() => setSidebarOpen((prev) => !prev)} />
        )}

        <main
          className={cn(
            isDashboard
              ? "px-4 pb-5 pt-5 sm:px-6 lg:px-8"
              : isWide
                ? "px-4 pb-16 pt-6 sm:px-6 lg:px-8"
                : "px-4 pb-20 pt-8 sm:px-6 lg:px-10",
          )}
        >
          <div
            className={cn(
              "mx-auto w-full",
              pathname === "/learning" ||
              pathname === "/courses" ||
              pathname === "/search" ||
              pathname === "/studio"
                ? "max-w-none"
                : isDashboard
                  ? "max-w-[1360px]"
                  : "max-w-[1160px]",
            )}
          >
            <ErrorBoundary resetKey={pathname}>
              <Outlet
                context={{ onMenuClick: () => setSidebarOpen((prev) => !prev) }}
              />
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
