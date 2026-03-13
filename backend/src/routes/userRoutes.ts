import { Router } from "express";
import { me } from "../controllers/userController.js";
import { requireAuth } from "../middleware/auth.js";

export const userRoutes = Router();

userRoutes.get("/me", requireAuth, me);

