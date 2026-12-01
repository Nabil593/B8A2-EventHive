import { type Secret, type SignOptions } from "jsonwebtoken";
import jwt from "jsonwebtoken";
import config from "../config/env";

type TJwtPayload = {
  id: number;
  role: "attendee" | "organizer";
};

const generateToken = (payload: TJwtPayload) => {
  return jwt.sign(payload, config.jwt_secret as Secret, {
    expiresIn: config.jwt_expire_in as NonNullable<SignOptions["expiresIn"]>,
  });
};

const verifyToken = (token: string) => {
  return jwt.verify(token, config.jwt_secret as Secret);
};

export const jwtHelpers = {
  generateToken,
  verifyToken,
};
