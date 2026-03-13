import type { NextFunction, Request, Response } from "express";
import { toHttpError } from "../lib/errors.js";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  const http = toHttpError(err);
  res.status(http.status).json({
    error: {
      message: http.message,
      details: http.details ?? null
    }
  });
}

