import jwt from "jsonwebtoken";
import { env } from "./env.js";

export type JwtPayload = {
  userId: number;
  role: "USER" | "ADMIN";
};

export function signToken(payload: JwtPayload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

export function verifyToken(token: string) {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
}

