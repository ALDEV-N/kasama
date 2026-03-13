import { Routes, Route, Navigate } from "react-router-dom";
import { TopNav } from "./components/TopNav";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { DashboardShell } from "./components/DashboardShell";

import { HomePage } from "./pages/public/HomePage";
import { AboutPage } from "./pages/public/AboutPage";
import { LoginPage } from "./pages/public/LoginPage";
import { RegisterPage } from "./pages/public/RegisterPage";

import { UserDashboard } from "./pages/user/UserDashboard";
import { MyRequestsPage } from "./pages/user/MyRequestsPage";
import { CreateRequestPage } from "./pages/user/CreateRequestPage";
import { RequestDetailsPage } from "./pages/user/RequestDetailsPage";
import { EditRequestPage } from "./pages/user/EditRequestPage";

import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { ManageRequestsPage } from "./pages/admin/ManageRequestsPage";
import { SuspiciousRequestsPage } from "./pages/admin/SuspiciousRequestsPage";
import { ManageUsersPage } from "./pages/admin/ManageUsersPage";

export default function App() {
  return (
    <div>
      <TopNav />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/app"
          element={
            <ProtectedRoute requiredRole="USER">
              <DashboardShell mode="user" />
            </ProtectedRoute>
          }
        >
          <Route index element={<UserDashboard />} />
          <Route path="requests" element={<MyRequestsPage />} />
          <Route path="requests/new" element={<CreateRequestPage />} />
          <Route path="requests/:id" element={<RequestDetailsPage />} />
          <Route path="requests/:id/edit" element={<EditRequestPage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <DashboardShell mode="admin" />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="requests" element={<ManageRequestsPage />} />
          <Route path="suspicious" element={<SuspiciousRequestsPage />} />
          <Route path="users" element={<ManageUsersPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

