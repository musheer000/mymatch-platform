export type UserRole = "USER" | "MY_MATCH";
export type OtpPurpose = "REGISTRATION" | "LOGIN_MFA" | "PASSWORD_RESET";

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  mfaEnabled: boolean;
}

export interface AuthResponse {
  message: string;
  mfaRequired: boolean;
  user: UserProfile | null;
}

const AUTH_BASE = "/api/v1/auth";

async function request<T>(path: string, init: RequestInit = {}, retryOn401 = true): Promise<T> {
  const res = await fetch(`${AUTH_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });

  if (res.status === 401 && retryOn401 && path !== "/login" && path !== "/refresh") {
    const refreshed = await fetch(`${AUTH_BASE}/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (refreshed.ok) {
      return request<T>(path, init, false);
    }
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status >= 502 && !data.error) {
      throw new Error("Unable to reach the server. Please make sure the backend gateway is running.");
    }
    throw new Error(data.error || "Unable to complete request");
  }
  return data as T;
}

export const authApi = {
  register(email: string, password: string, role: UserRole) {
    return request<AuthResponse>("/register", {
      method: "POST",
      body: JSON.stringify({ email, password, role }),
    });
  },

  verifyOtp(email: string, otpCode: string, purpose: OtpPurpose) {
    return request<AuthResponse>("/verify-otp", {
      method: "POST",
      body: JSON.stringify({ email, otpCode, purpose }),
    });
  },

  login(email: string, password: string, otpCode?: string) {
    return request<AuthResponse>("/login", {
      method: "POST",
      body: JSON.stringify(otpCode ? { email, password, otpCode } : { email, password }),
    });
  },

  me() {
    return request<UserProfile>("/me", { method: "GET" });
  },

  logout() {
    return request<void>("/logout", { method: "POST" }, false);
  },
};
