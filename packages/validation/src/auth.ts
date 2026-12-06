import { z } from "zod";

export const EmailOtpRequestSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
});
export type EmailOtpRequestDto = z.infer<typeof EmailOtpRequestSchema>;

export const EmailOtpVerifySchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  otp: z.string().regex(/^\d{6}$/, "OTP must be a 6-digit numeric code"),
  deviceName: z.string().trim().min(1).max(120),
});
export type EmailOtpVerifyDto = z.infer<typeof EmailOtpVerifySchema>;

export const GoogleOAuthSchema = z.object({
  idToken: z.string().min(20).optional(),
  code: z.string().min(8).optional(),
  state: z.string().min(16).optional(),
  codeVerifier: z.string().min(43).max(128).optional(),
  redirectUri: z.url().optional(),
  deviceName: z.string().trim().min(1).max(120),
}).refine(
  (data) =>
    Boolean(data.idToken) ||
    Boolean(data.code && data.state && data.codeVerifier && data.redirectUri),
  {
    error: "Provide either idToken or full PKCE parameters (code, state, codeVerifier, redirectUri).",
  }
);
export type GoogleOAuthDto = z.infer<typeof GoogleOAuthSchema>;

export const GoogleOAuthPkceStartSchema = z.object({
  codeChallenge: z
    .string()
    .regex(/^[A-Za-z0-9_-]{43,128}$/, "Invalid PKCE S256 codeChallenge"),
  redirectUri: z.url(),
});
export type GoogleOAuthPkceStartDto = z.infer<typeof GoogleOAuthPkceStartSchema>;

export const RefreshTokenBodySchema = z.object({
  refreshToken: z.string().min(20).optional(),
});
export type RefreshTokenBodyDto = z.infer<typeof RefreshTokenBodySchema>;

export const AccountDeleteConfirmSchema = z.object({
  confirmationText: z.literal("DELETE"),
});
export type AccountDeleteConfirmDto = z.infer<typeof AccountDeleteConfirmSchema>;
