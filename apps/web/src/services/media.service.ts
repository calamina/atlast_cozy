import { AddMediaRequestSchema } from "api-contract";
import type { MediaForm } from "api-contract";
import { API_BASE_URL, getRequestError } from "../utils/http";

export async function addMedia(wikipediaPageId: number, userData: MediaForm): Promise<void> {
  const parsedRequest = AddMediaRequestSchema.safeParse({ wikipediaPageId, userData });
  if (!parsedRequest.success) {
    throw new Error(parsedRequest.error.issues.map((issue) => issue.message).join(" "));
  }

  const response = await fetch(`${API_BASE_URL}/api/media`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsedRequest.data),
  });

  if (!response.ok) {
    throw await getRequestError(response, "Add media");
  }
}
