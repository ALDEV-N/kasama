import { Navigate } from "react-router-dom";
import { useAuth } from "../state/auth";
import { Loading } from "./Loading";
import type { Role } from "../types";
import type { ReactNode } from "react";

export function ProtectedRoute({
  children,
  requiredRole
}: {
  children: ReactNode;
  requiredRole?: Role;
}) {
  const { isLoading, isAuthed, role } = useAuth();

  if (isLoading) return <Loading label="Checking session..." />;
  if (!isAuthed) return <Navigate to="/login" replace />;
  if (requiredRole && role !== requiredRole) return <Navigate to="/" replace />;
  return <>{children}</>;
}

