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

export interface AiMatchInsight {
  provider: string;
  synergySummary: string;
  outfitVibe: string;
  icebreakers: string[];
}

export interface ChatMessageItem {
  id: string;
  matchId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export type PinType = "IMAGE" | "VIDEO";

export interface LifestylePinItem {
  id: string;
  authorId: string;
  pinType: PinType;
  boardTheme: string;
  boardCategory: string;
  mediaObjectKey: string;
  caption?: string;
  minTrustLevel: number;
  createdAt: string;
}

export interface DailyStoryItem {
  id: string;
  authorId: string;
  mediaObjectKey: string;
  minTrustLevel: number;
  expiresAt: string;
  createdAt: string;
}

export interface TrustRelationshipItem {
  id: string;
  ownerId: string;
  viewerId: string;
  trustLevel: number;
}

export interface DiscoverStoryDetails {
  firstName: string;
  lastName?: string | null;
  nickName: string;
  heightCm: number;
  weightKg: number;
  aboutSelf: string;
  jobDesignation: string;
  collegeLife: string;
  culture: string;
  presentStory: string;
  feelingMood: string;
  feelingNote: string;
}

export interface DiscoverProfileItem {
  userId: string;
  displayName: string;
  age: number;
  identityType: string;
  countryCode: string;
  uniqueMemberId: string;
  story: DiscoverStoryDetails;
  standingPhoto: string;
  favoritePhotos: string[];
  termsAccepted: boolean;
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
  getAiMatchInsight: (payload: {
    overallScore: number;
    fashionScore: number;
    lifestyleScore: number;
    sharedStyles: string[];
    sharedLifestyle: string[];
  }) =>
    apiJson<AiMatchInsight>("/api/v1/matches/ai-insight", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getMessages: (matchId: string) => apiJson<ChatMessageItem[]>(`/api/v1/chat/${matchId}`),
  sendMessage: (matchId: string, body: string) =>
    apiJson<ChatMessageItem>(`/api/v1/chat/${matchId}`, {
      method: "POST",
      body: JSON.stringify({ body }),
    }),
  getBoardPins: (trustTier = 4) => apiJson<LifestylePinItem[]>(`/api/v1/pins?trustTier=${trustTier}`),
  createPin: (payload: {
    pinType: PinType;
    boardTheme: string;
    boardCategory: string;
    mediaObjectKey: string;
    caption?: string;
    minTrustLevel: number;
  }) =>
    apiJson<LifestylePinItem>("/api/v1/pins", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getStories: (trustTier = 4) => apiJson<DailyStoryItem[]>(`/api/v1/stories?trustTier=${trustTier}`),
  createStory: (payload: { mediaObjectKey: string; minTrustLevel: number }) =>
    apiJson<DailyStoryItem>("/api/v1/stories", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getMyTrustList: () => apiJson<TrustRelationshipItem[]>("/api/v1/trust/me"),
  setTrustLevel: (viewerId: string, trustLevel: number) =>
    apiJson<TrustRelationshipItem>(`/api/v1/trust/${encodeURIComponent(viewerId)}`, {
      method: "POST",
      body: JSON.stringify({ trustLevel }),
    }),
  discoverProfiles: () => apiJson<DiscoverProfileItem[]>("/api/v1/users/profile/discover"),
};
