import type {} from "../types/express";
import { NextFunction, Request, RequestHandler, Response } from "express";
import { jwtHelpers } from "../utils/jwtHelpers";

const verifyToken: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : req.headers.authorization;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "You are not authorized!",
      });
      return;
    }

    const verifiedUser = jwtHelpers.verifyToken(token);

    req.user = verifiedUser as {
      id: number;
      role: "attendee" | "organizer";
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token!",
    });
  }
};

const verifyRole = (...roles: ("attendee" | "organizer")[]): RequestHandler => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission!",
      });
      return;
    }

    next();
  };
};

export const authMiddleware = {
  verifyToken,
  verifyRole,
};
