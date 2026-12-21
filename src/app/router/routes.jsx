/* eslint-disable react-refresh/only-export-components */
import { lazy } from "react";
import { createHashRouter } from "react-router-dom";

import PublicLayout from "@/layouts/PublicLayout";
import AuthLayout from "@/layouts/AuthLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";
import NotFoundPage from "./NotFoundPage";

const LandingPage = lazy(() => import("@/features/home/pages/LandingPage"));
const DocsPage = lazy(() => import("@/features/docs/pages/DocsPage"));
const UnauthorizedPage = lazy(() => import("@/features/auth/pages/UnauthorizedPage"));
const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage"));
const RegisterPage = lazy(() => import("@/features/auth/pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("@/features/auth/pages/ForgotPasswordPage"));
const VerifyEmailPage = lazy(() => import("@/features/auth/pages/VerifyEmailPage"));
const VerifyResetOtpPage = lazy(() => import("@/features/auth/pages/VerifyResetOtpPage"));
const ResetPasswordPage = lazy(() => import("@/features/auth/pages/ResetPasswordPage"));
const DashboardPage = lazy(() => import("@/features/dashboard/pages/DashboardPage"));
const CoursesPage = lazy(() => import("@/features/courses/pages/CoursesPage"));
const CourseDetailsPage = lazy(() => import("@/features/courses/pages/CourseDetailsPage"));
const SearchPage = lazy(() => import("@/features/search/pages/SearchPage"));
const ResourcesPage = lazy(() => import("@/features/resources/pages/ResourcesPage"));
const StudyRoomsPage = lazy(() => import("@/features/studyrooms/pages/StudyRoomsPage"));
const StudyRoomPage = lazy(() => import("@/features/studyrooms/pages/StudyRoomPage"));
const SkillTreePage = lazy(() => import("@/features/skills/pages/SkillTreePage"));
const ActivityFeedPage = lazy(() => import("@/features/notifications/pages/ActivityFeedPage"));
const MyLearningPage = lazy(() => import("@/features/enrollment/pages/MyLearningPage"));
const StudioPage = lazy(() => import("@/features/studio/pages/StudioPage"));
const CourseEditorPage = lazy(() => import("@/features/studio/pages/CourseEditorPage"));
const NewCoursePage = lazy(() =>
  import("@/features/studio/pages/CourseEditorPage").then((m) => ({ default: m.NewCoursePage }))
);
const ToolsPage = lazy(() => import("@/features/tools/pages/ToolsPage"));
const ToolRoute = lazy(() =>
  import("@/features/tools/toolRoutes").then((m) => ({ default: m.ToolRoute }))
);
const EventsPage = lazy(() => import("@/features/events/pages/EventsPage"));
const EventDetailsPage = lazy(() => import("@/features/events/pages/EventDetailsPage"));
const EventManagementPage = lazy(() => import("@/features/events/pages/EventManagementPage"));
const CommunitiesPage = lazy(() => import("@/features/community/pages/CommunitiesPage"));
const CommunityDetailPage = lazy(() => import("@/features/community/pages/CommunityDetailPage"));
const ProfilePage = lazy(() => import("@/features/profile/pages/ProfilePage"));
const ProfileEdit = lazy(() => import("@/features/profile/pages/ProfileEdit"));
const ProfileSettings = lazy(() => import("@/features/profile/pages/ProfileSettings"));
const LearningPage = lazy(() => import("@/features/learning/pages/LearningPage"));

const router = createHashRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/docs", element: <DocsPage /> },
      { path: "/docs/:slug", element: <DocsPage /> },
      { path: "/unauthorized", element: <UnauthorizedPage /> },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
      { path: "/verify-email", element: <VerifyEmailPage /> },
      { path: "/verify-reset-otp", element: <VerifyResetOtpPage /> },
      { path: "/reset-password", element: <ResetPasswordPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: "/dashboard", element: <DashboardPage /> },
          { path: "/courses", element: <CoursesPage /> },
          { path: "/courses/:courseId", element: <CourseDetailsPage /> },
          { path: "/search", element: <SearchPage /> },
          { path: "/resources", element: <ResourcesPage /> },
          { path: "/rooms", element: <StudyRoomsPage /> },
          { path: "/rooms/:roomId", element: <StudyRoomPage /> },
          { path: "/skills", element: <SkillTreePage /> },
          { path: "/activity", element: <ActivityFeedPage /> },
          { path: "/learning", element: <MyLearningPage /> },
          { path: "/studio", element: <StudioPage /> },
          { path: "/studio/new", element: <NewCoursePage /> },
          { path: "/studio/:courseId", element: <CourseEditorPage /> },
          { path: "/tools", element: <ToolsPage /> },
          { path: "/tools/:toolId", element: <ToolRoute /> },
          { path: "/events", element: <EventsPage /> },
          { path: "/events/:eventId", element: <EventDetailsPage /> },
          { path: "/events/manage", element: <EventManagementPage /> },
          { path: "/communities", element: <CommunitiesPage /> },
          { path: "/communities/:communityId", element: <CommunityDetailPage /> },
          { path: "/profile", element: <ProfilePage /> },
          { path: "/profile/edit", element: <ProfileEdit /> },
          { path: "/profile/settings", element: <ProfileSettings /> },
        ],
      },
      { path: "/learning/:courseId", element: <LearningPage /> },
    ],
  },
  {
    path: "*",
    element: <PublicLayout />,
    children: [{ path: "*", element: <NotFoundPage /> }],
  },
]);

export default router;
