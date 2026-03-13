import { Router } from "express";
import {
  adminStats,
  deleteRequest,
  deleteUser,
  getRequest,
  listAllRequests,
  listUsers,
  setUserRole,
  updateRequestStatus
} from "../controllers/adminController.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

export const adminRoutes = Router();

adminRoutes.use(requireAuth, requireAdmin);

adminRoutes.get("/stats", adminStats);
adminRoutes.get("/requests", listAllRequests);
adminRoutes.get("/requests/:id", getRequest);
adminRoutes.patch("/requests/:id/status", updateRequestStatus);
adminRoutes.delete("/requests/:id", deleteRequest);

adminRoutes.get("/users", listUsers);
adminRoutes.patch("/users/:id/role", setUserRole);
adminRoutes.delete("/users/:id", deleteUser);

