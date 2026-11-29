import { useState } from "react";
import { Outlet } from "react-router-dom";

import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import useNotificationRealtime from "@/features/notifications/hooks/useNotificationRealtime";

export const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // One socket for the signed-in user's notification room, mounted once for
  // the whole workspace so the bell updates on every page.
  useNotificationRealtime();

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-main min-h-screen lg:pl-[248px]">
        <Header onMenuClick={() => setSidebarOpen((prev) => !prev)} />

        <main className="px-4 pb-20 pt-8 sm:px-6 lg:px-10">
          <div className="mx-auto w-full max-w-[1160px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
