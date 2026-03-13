import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  createRequest,
  deleteMyRequest,
  getMyRequest,
  listMyRequests,
  updateMyRequest
} from "../controllers/requestController.js";

export const requestRoutes = Router();

requestRoutes.post("/", requireAuth, createRequest);
requestRoutes.get("/", requireAuth, listMyRequests);
requestRoutes.get("/:id", requireAuth, getMyRequest);
requestRoutes.patch("/:id", requireAuth, updateMyRequest);
requestRoutes.delete("/:id", requireAuth, deleteMyRequest);

