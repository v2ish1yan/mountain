export type PeakLite = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  ele: number | null;
};

export type PeakDetail = PeakLite & {
  intro: string | null;
  imageUrl: string | null;
  source: string;
  updatedAt: string;
};

export type CommentItem = {
  id: string;
  nickname: string;
  content: string;
  createdAt: string;
};

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `请求失败：${res.status}`);
  }
  return (await res.json()) as T;
}

export function getPeaksByBbox(params: {
  west: number;
  south: number;
  east: number;
  north: number;
  limit?: number;
}) {
  const sp = new URLSearchParams({
    west: String(params.west),
    south: String(params.south),
    east: String(params.east),
    north: String(params.north)
  });
  if (params.limit) sp.set("limit", String(params.limit));
  return apiFetch<{ peaks: PeakLite[] }>(`/api/peaks?${sp.toString()}`);
}

export function getPeakDetail(id: string) {
  return apiFetch<{ peak: PeakDetail }>(`/api/peaks/${id}`);
}

export function getApprovedComments(peakId: string, page = 1, pageSize = 20) {
  const sp = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize)
  });
  return apiFetch<{
    items: CommentItem[];
    total: number;
    page: number;
    pageSize: number;
  }>(`/api/peaks/${peakId}/comments?${sp.toString()}`);
}

export function submitComment(peakId: string, payload: { nickname: string; content: string }) {
  return apiFetch<{ message: string; comment: { id: string; status: string; createdAt: string } }>(
    `/api/peaks/${peakId}/comments`,
    { method: "POST", body: JSON.stringify(payload) }
  );
}

// ---- Admin ----

export function adminLogin(password: string) {
  return apiFetch<{ token: string }>(`/api/admin/login`, {
    method: "POST",
    body: JSON.stringify({ password })
  });
}

export type AdminCommentItem = {
  id: string;
  peakId: string;
  nickname: string;
  content: string;
  status: "pending" | "approved" | "rejected";
  rejectReason: string | null;
  createdAt: string;
  peak: { name: string };
};

export function adminListComments(token: string, status: "pending" | "approved" | "rejected" = "pending") {
  const sp = new URLSearchParams({ status });
  return apiFetch<{ items: AdminCommentItem[]; total: number; page: number; pageSize: number }>(
    `/api/admin/comments?${sp.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
}

export function adminApprove(token: string, commentId: string) {
  return apiFetch<{ comment: { id: string; status: string } }>(
    `/api/admin/comments/${commentId}/approve`,
    { method: "POST", headers: { Authorization: `Bearer ${token}` } }
  );
}

export function adminReject(token: string, commentId: string, reason?: string) {
  return apiFetch<{ comment: { id: string; status: string } }>(
    `/api/admin/comments/${commentId}/reject`,
    {
      method: "POST",
      body: JSON.stringify({ reason }),
      headers: { Authorization: `Bearer ${token}` }
    }
  );
}

