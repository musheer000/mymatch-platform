export type IdentityType = "MALE" | "FEMALE" | "TRANS" | "OTHER";

export interface SavedWelcomeProfile {
  userId: string;
  displayName: string;
  age: number;
  identityType: IdentityType;
  countryCode: string;
  uniqueMemberId: string;
}

export interface StoryDetails {
  firstName: string;
  lastName: string | null;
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
  bodyCount: number | null;
  breakupsCount: number | null;
  address: string | null;
  phoneNumber: string | null;
}

export interface PrivacyControls {
  addressTier: number;
  phoneTier: number;
  historyTier: number;
  favoritesTier: number;
}

export interface FullProfileData {
  userId: string;
  displayName: string;
  age: number;
  identityType: IdentityType;
  countryCode: string;
  uniqueMemberId: string;
  story: StoryDetails;
  privacy: PrivacyControls;
  standingPhoto: string;
  favoritePhotos: string[];
  termsAccepted: boolean;
}

const PROFILE_BASE = "/api/v1/users/profile";

export const profileApi = {
  async getMyProfile(): Promise<SavedWelcomeProfile | null> {
    const res = await fetch(`${PROFILE_BASE}/me`, {
      method: "GET",
      credentials: "include",
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Could not load profile");
    return res.json();
  },

  async saveWelcomeProfile(payload: {
    displayName: string;
    age: number;
    identityType: IdentityType;
    countryCode: string;
  }): Promise<SavedWelcomeProfile> {
    const res = await fetch(`${PROFILE_BASE}/welcome`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Could not save profile");
    return data as SavedWelcomeProfile;
  },

  async getFullProfile(): Promise<FullProfileData | null> {
    const res = await fetch(`${PROFILE_BASE}/full`, {
      method: "GET",
      credentials: "include",
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Could not load story");
    return res.json();
  },

  async saveFullProfile(payload: {
    story: StoryDetails;
    privacy: PrivacyControls;
    standingPhoto: string;
    favoritePhotos: string[];
    termsAccepted: boolean;
  }): Promise<FullProfileData> {
    const res = await fetch(`${PROFILE_BASE}/full`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Could not save story");
    return data as FullProfileData;
  },

  async previewByTrustTier(tier: number): Promise<FullProfileData> {
    const res = await fetch(`${PROFILE_BASE}/preview?tier=${tier}`, {
      method: "GET",
      credentials: "include",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Could not load preview");
    return data as FullProfileData;
  },
};
