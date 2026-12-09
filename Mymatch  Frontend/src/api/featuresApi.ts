export interface DailyPlanItem {
  id: string;
  planDate: string;
  planSummary: string;
  outfitTags: string;
  minTrustLevel: number;
}

export interface MatchScoreItem {
  id: string;
  userAId: string;
  userBId: string;
  overallScore: number;
  fashionScore: number;
  lifestyleScore: number;
  status: string;
}

export interface ChatMessageItem {
  id: string;
  matchId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

async function apiJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data as T;
}

export const featuresApi = {
  getMyPlans: () => apiJson<DailyPlanItem[]>("/api/v1/daily-plan/me"),
  saveTodayPlan: (planSummary: string, outfitTags: string[], minTrustLevel: number) =>
    apiJson<DailyPlanItem>("/api/v1/daily-plan", {
      method: "POST",
      body: JSON.stringify({
        planSummary,
        outfitTagsJson: JSON.stringify(outfitTags),
        minTrustLevel,
      }),
    }),
  getMyMatches: () => apiJson<MatchScoreItem[]>("/api/v1/matches/me"),
  computeMatch: (payload: {
    targetUserId: string;
    myFashionStyles: string[];
    targetFashionStyles: string[];
    myLifestyleTags: string[];
    targetLifestyleTags: string[];
    myHeightCm: number;
    targetHeightCm: number;
  }) =>
    apiJson<MatchScoreItem>("/api/v1/matches/score", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getMessages: (matchId: string) => apiJson<ChatMessageItem[]>(`/api/v1/chat/${matchId}`),
  sendMessage: (matchId: string, body: string) =>
    apiJson<ChatMessageItem>(`/api/v1/chat/${matchId}`, {
      method: "POST",
      body: JSON.stringify({ body }),
    }),
};
