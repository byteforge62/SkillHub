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
  // The course editor is its own canvas window with a top toolbar, so the
  // shared header is hidden there to give the canvas the full height.
  const isStudioCanvas = /^\/studio\/(?!new\/?$)[^/]+\/?$/.test(pathname);
  const isWide =
    isDashboard ||
    isStudioCanvas ||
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
        {/* The dashboard and the studio canvas use their own top tools so the
            whole view fits on one screen. */}
        {!isDashboard && !isStudioCanvas && (
          <Header onMenuClick={() => setSidebarOpen((prev) => !prev)} />
        )}

        <main
          className={cn(
            isStudioCanvas
              ? "px-2 pb-2 pt-2 lg:px-3 lg:pb-2.5 lg:pt-2.5"
              : isDashboard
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
              pathname === "/studio" ||
              isStudioCanvas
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
