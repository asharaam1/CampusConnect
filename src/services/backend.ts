const BACKEND_BASE_URL =
  process.env.EXPO_PUBLIC_BACKEND_URL || "http://10.0.2.2:3000";

interface CreatePostPayload {
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  imageUrl?: string;
  tags?: string[];
}

async function fetchJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BACKEND_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Backend request failed: ${response.status} ${text}`);
  }

  return response.json();
}

export async function getPopularPosts() {
  return fetchJson<any[]>("/api/popular-posts");
}

export async function getNotifications(userId: string) {
  return fetchJson<any[]>(`/api/notifications/${userId}`);
}

export async function markNotificationRead(notificationId: string) {
  return fetchJson<{ success: boolean }>(`/api/notifications/${notificationId}/read`, {
    method: "POST",
  });
}

export async function createBackendPost(payload: CreatePostPayload) {
  return fetchJson<any>("/api/create-post", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
