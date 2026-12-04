import { useEffect, useState } from "react";
import { authApi, UserProfile } from "./api/authApi";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import "./index.css";

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    authApi
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="min-h-[100dvh] grid place-items-center px-4">
        <div className="flex items-center gap-3 text-xs tracking-[0.22em] uppercase text-[#D0ADFF] font-mono">
          <span className="h-2 w-2 rounded-full bg-[#FFF7F3] animate-pulse" />
          MyMatch
        </div>
      </div>
    );
  }

  return user ? (
    <DashboardPage user={user} onLoggedOut={() => setUser(null)} />
  ) : (
    <AuthPage onAuthenticated={setUser} />
  );
}
