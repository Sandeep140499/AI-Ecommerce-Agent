
import type {
  Request,
  Response,
  NextFunction,
} from "express";

export function errorMiddleware(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (res.headersSent) {
    next(error);
    return;
  }

  console.error(error);

  const code = (error as NodeJS.ErrnoException)?.code;

  if (code === "ENOENT") {
    res.status(404).json({
      success: false,
      message: "Requested report is not available",
    });

    return;
  }

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
