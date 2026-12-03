import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import AppError from "../utils/appError.utils";

export const validate =
  (schema: z.ZodType) => (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      throw new AppError(
        result.error.issues.map((i) => i.message).join(", "),
        400,
      );
    }
    req.body = result.data;
    next();
  };

  export const validateParams =
    (schema: z.ZodType) => (req: Request, _res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.params);
        if (!result.success) {
            throw new AppError(
                result.error.issues.map((i) => i.message).join(", "),
                400,
            );
        }
        next();
    };