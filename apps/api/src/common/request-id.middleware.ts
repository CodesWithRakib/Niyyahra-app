import { randomUUID } from "node:crypto";
import { Injectable, type NestMiddleware } from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";

export interface RequestWithContext extends Request {
  requestId?: string;
}

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: RequestWithContext, res: Response, next: NextFunction): void {
    const incoming = req.header("x-request-id");
    const requestId =
      incoming && incoming.trim().length > 0 && incoming.length <= 64
        ? incoming.trim()
        : `req_${randomUUID().replace(/-/g, "")}`;

    req.requestId = requestId;
    res.setHeader("x-request-id", requestId);
    next();
  }
}
