import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import type { Response } from "express";
import { ZodValidationException } from "nestjs-zod";
import type { ZodError } from "zod";
import { AppLoggerService } from "./logger.service.js";
import type { RequestWithContext } from "./request-id.middleware.js";

export interface ApiErrorDetail {
  readonly path: string;
  readonly message: string;
}

export interface ApiErrorEnvelope {
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly details?: readonly ApiErrorDetail[];
    readonly requestId: string;
  };
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: AppLoggerService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<RequestWithContext>();
    const requestId = req.requestId ?? "req_unknown";

    if (exception instanceof ZodValidationException) {
      const zodError = exception.getZodError() as ZodError;
      const details: ApiErrorDetail[] = zodError.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));
      res.status(HttpStatus.BAD_REQUEST).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed.",
          details,
          requestId,
        },
      } satisfies ApiErrorEnvelope);
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const rawResponse = exception.getResponse();
      let code = `HTTP_${String(status)}`;
      let message = exception.message;
      let details: readonly ApiErrorDetail[] | undefined;

      if (typeof rawResponse === "object") {
        const obj = rawResponse as Record<string, unknown>;
        if (typeof obj["code"] === "string") {
          code = obj["code"];
        }
        if (typeof obj["message"] === "string") {
          message = obj["message"];
        } else if (Array.isArray(obj["message"])) {
          message = obj["message"].map(String).join("; ");
        }
        if (Array.isArray(obj["details"])) {
          details = obj["details"] as ApiErrorDetail[];
        }
      }

      res.status(status).json({
        error: {
          code,
          message,
          ...(details ? { details } : {}),
          requestId,
        },
      } satisfies ApiErrorEnvelope);
      return;
    }

    this.logger.error(
      `Unhandled exception on ${req.method} ${req.originalUrl}`,
      exception instanceof Error ? exception.stack : String(exception),
      "GlobalExceptionFilter"
    );

    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occurred.",
        requestId,
      },
    } satisfies ApiErrorEnvelope);
  }
}
