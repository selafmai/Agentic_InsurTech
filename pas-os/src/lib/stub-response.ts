import type { Response } from "express";

export function stubJson<T extends Record<string, unknown>>(
  res: Response,
  status: number,
  body: T,
): void {
  res.status(status).json({ ...body, _stub: true });
}

export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID()}`;
}