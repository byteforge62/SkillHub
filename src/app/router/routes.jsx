import { createHashRouter } from "react-router-dom";

import PublicLayout from "@/layouts/PublicLayout";
import AuthLayout from "@/layouts/AuthLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";
import NotFoundPage from "./NotFoundPage";

import { LandingPage } from "@/features/home/pages/LandingPage";

import LoginPage from "@/features/auth/pages/LoginPage";
import { RegisterPage } from "@/features/auth/pages/RegisterPage";
import { ForgotPasswordPage } from "@/features/auth/pages/ForgotPasswordPage";
import VerifyEmailPage from "@/features/auth/pages/VerifyEmailPage";
import { ResetPasswordPage } from "@/features/auth/pages/ResetPasswordPage";
import { VerifyResetOtpPage } from "@/features/auth/pages/VerifyResetOtpPage";
import { UnauthorizedPage } from "@/features/auth/pages/UnauthorizedPage";

import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { CoursesPage } from "@/features/courses/pages/CoursesPage";
import { CourseDetailsPage } from "@/features/courses/pages/CourseDetailsPage";
import { SearchPage } from "@/features/search/pages/SearchPage";
import { StudyRoomsPage } from "@/features/studyrooms/pages/StudyRoomsPage";
import { StudyRoomPage } from "@/features/studyrooms/pages/StudyRoomPage";
import { SkillTreePage } from "@/features/skills/pages/SkillTreePage";
import { ActivityFeedPage } from "@/features/notifications/pages/ActivityFeedPage";
import { ResourcesPage } from "@/features/resources/pages/ResourcesPage";
import { MyLearningPage } from "@/features/enrollment/pages/MyLearningPage";
import { LearningPage } from "@/features/learning/pages/LearningPage";

import { StudioPage } from "@/features/studio/pages/StudioPage";
import {
  CourseEditorPage,
  NewCoursePage,
} from "@/features/studio/pages/CourseEditorPage";

import { ToolsPage } from "@/features/tools/pages/ToolsPage";
import { ToolRoute } from "@/features/tools/toolRoutes";

import { EventsPage } from "@/features/events/pages/EventsPage";
import { EventDetailsPage } from "@/features/events/pages/EventDetailsPage";
import { EventManagementPage } from "@/features/events/pages/EventManagementPage";

import { CommunitiesPage } from "@/features/community/pages/CommunitiesPage";
import { CommunityDetailPage } from "@/features/community/pages/CommunityDetailPage";

import { ProfilePage } from "@/features/profile/pages/ProfilePage";
import { ProfileEdit } from "@/features/profile/pages/ProfileEdit";
import { ProfileSettings } from "@/features/profile/pages/ProfileSettings";

const router = createHashRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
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
