import type { NextRequest } from "next/server";

/** JSON error body shared by every Route Handler. */
export type ApiError = { error: string };

/** Parsed request body if it is a JSON object; `null` for anything else. */
export async function readJsonObject(request: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return typeof body === "object" && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}
