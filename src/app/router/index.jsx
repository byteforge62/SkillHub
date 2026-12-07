import { Suspense } from "react";
import { RouterProvider } from "react-router-dom";
import router from "./routes";

const AppRouter = () => {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <RouterProvider router={router} />
    </Suspense>
  );
};

export default AppRouter;
