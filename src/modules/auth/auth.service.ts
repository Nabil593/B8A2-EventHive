import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { jwtHelpers } from "../../utils/jwtHelpers";
import { passwordhelpers } from "../../utils/passwordHelpers";
import type { ILogin, ISignup } from "./auth.interface";

// User Signup Service
const userSignupService = async (payload: ISignup, role: string) => {
  const { name, email, password } = payload;

  const hashedPassword = await passwordhelpers.hashPassword(password);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role],
  );

  return result.rows[0];
};

// User Login Service
const userLoginService = async (payload: ILogin) => {
  const { email, password } = payload;

  const result = await pool.query(
    `SELECT id, name, email, password, role 
     FROM users WHERE email=$1`,
    [email],
  );

  const user = result.rows[0];

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatched = await passwordhelpers.verifyPassword(
    password,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const token = jwtHelpers.generateToken(jwtPayload);

  return {
    token: token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  userSignupService,
  userLoginService,
};
