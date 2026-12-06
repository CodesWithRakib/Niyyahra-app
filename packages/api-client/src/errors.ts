import { z } from "zod";

export const ApiErrorDetailSchema = z.object({
  path: z.string(),
  message: z.string(),
});

export const ApiErrorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.array(ApiErrorDetailSchema).optional(),
    requestId: z.string(),
  }),
});

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "NETWORK_ERROR"
  | "TIMEOUT_ERROR"
  | "ABORTED_ERROR"
  | "MALFORMED_RESPONSE_ERROR"
  | (string & {});

export interface ApiClientErrorOptions {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly message: string;
  readonly requestId?: string | undefined;
  readonly details?: ReadonlyArray<{ readonly path: string; readonly message: string }> | undefined;
  readonly cause?: unknown;
}

export class ApiClientError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly requestId: string | undefined;
  readonly details: ReadonlyArray<{ readonly path: string; readonly message: string }> | undefined;

  constructor(options: ApiClientErrorOptions) {
    super(options.message, { cause: options.cause });
    this.name = "ApiClientError";
    this.code = options.code;
    this.status = options.status;
    this.requestId = options.requestId;
    this.details = options.details;
  }
}
