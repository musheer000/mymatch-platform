export type IdentityType = "MALE" | "FEMALE" | "TRANS" | "OTHER";

export interface SavedWelcomeProfile {
  userId: string;
  displayName: string;
  age: number;
  identityType: IdentityType;
  countryCode: string;
  uniqueMemberId: string;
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
    if (!res.ok) {
      throw new Error(data.error || "Could not save profile");
    }
    return data as SavedWelcomeProfile;
  },
};
