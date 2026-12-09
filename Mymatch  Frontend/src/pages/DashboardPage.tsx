import { FormEvent, useEffect, useState } from "react";
import { Check, Copy, Eye, FileEdit, Globe2, Heart, ShieldCheck, Sparkles, Volume2 } from "lucide-react";
import { authApi, UserProfile } from "../api/authApi";
import { FullProfileData, IdentityType, profileApi, SavedWelcomeProfile } from "../api/profileApi";
import AmbientMatchDiagrams from "../components/AmbientMatchDiagrams";
import CountryFlag from "../components/CountryFlag";
import CountryLandmarkBackdrop from "../components/CountryLandmarkBackdrop";
import LifestyleWorkspace from "../components/LifestyleWorkspace";
import MatchStoryViewer from "../components/MatchStoryViewer";
import StoryProfileForm from "../components/StoryProfileForm";
import { COUNTRIES, CountryInfo } from "../data/countries";
import { playPeacefulChime } from "../utils/peacefulSound";

interface DashboardPageProps {
  user: UserProfile;
  onLoggedOut: () => void;
}

type IdentityOption = {
  id: IdentityType;
  label: string;
  emoji: string;
};

type DashboardView = "card" | "form" | "preview" | "hub";

const IDENTITY_OPTIONS: IdentityOption[] = [
  { id: "MALE", label: "Male", emoji: "👨" },
  { id: "FEMALE", label: "Female", emoji: "👩" },
  { id: "TRANS", label: "Trans", emoji: "🏳️‍⚧️" },
  { id: "OTHER", label: "Other", emoji: "✨" },
];

const TRUST_TIERS = [
  { level: "Tier 01", title: "First Glance", desc: "Your bio, culture & style signature" },
  { level: "Tier 02", title: "Daily Rhythm", desc: "Today's outfit, meals & fitness vibe" },
  { level: "Tier 03", title: "Candid Moments", desc: "24-hour stories & lifestyle reels" },
  { level: "Tier 04", title: "Kindred Circle", desc: "Warm conversations built on trust" },
];

export default function DashboardPage({ user, onLoggedOut }: DashboardPageProps) {
  const [displayName, setDisplayName] = useState("");
  const [age, setAge] = useState("");
  const [selectedIdentity, setSelectedIdentity] = useState<IdentityOption>(IDENTITY_OPTIONS[0]);
  const [selectedCountry, setSelectedCountry] = useState<CountryInfo>(COUNTRIES[0]);

  const [savedProfile, setSavedProfile] = useState<SavedWelcomeProfile | null>(null);
  const [fullProfile, setFullProfile] = useState<FullProfileData | null>(null);
  const [view, setView] = useState<DashboardView>("card");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    Promise.all([profileApi.getMyProfile(), profileApi.getFullProfile()])
      .then(([welcome, full]) => {
        if (welcome) setSavedProfile(welcome);
        if (full) setFullProfile(full);
      })
      .catch(() => {})
      .finally(() => setLoadingProfile(false));
  }, []);

  const handleWelcomeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = displayName.trim();
    const numericAge = Number(age);
    if (!cleanedName || Number.isNaN(numericAge) || numericAge < 18 || numericAge > 120) return;

    setError(null);
    setSaving(true);
    try {
      const saved = await profileApi.saveWelcomeProfile({
        displayName: cleanedName,
        age: numericAge,
        identityType: selectedIdentity.id,
        countryCode: selectedCountry.code,
      });
      playPeacefulChime();
      setSavedProfile(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  const handleCopyId = async () => {
    if (!savedProfile) return;
    await navigator.clipboard.writeText(savedProfile.uniqueMemberId).catch(() => {});
    setCopiedId(true);
    window.setTimeout(() => setCopiedId(false), 1800);
  };

  const handleLogout = async () => {
    await authApi.logout();
    onLoggedOut();
  };

  const activeCountry =
    (savedProfile && COUNTRIES.find((c) => c.code === savedProfile.countryCode)) || selectedCountry;
  const activeIdentity =
    (savedProfile && IDENTITY_OPTIONS.find((i) => i.id === savedProfile.identityType)) ||
    selectedIdentity;

  if (loadingProfile) {
    return (
      <div
        style={{ background: selectedCountry.bgGradient }}
        className="min-h-[100dvh] grid place-items-center px-4 text-[#FFF7F3]"
      >
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-[#D0ADFF]">
          <span className="h-2 w-2 rounded-full bg-[#FFF7F3] animate-pulse" />
          Preparing Your Sanctuary
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ background: activeCountry.bgGradient }}
      className="relative min-h-[100dvh] overflow-hidden text-[#FFF7F3] px-4 py-8 sm:px-6 md:px-10 lg:px-12 flex items-center justify-center transition-all duration-700"
    >
      {/* Dynamic Country Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="constellation-grid absolute inset-0 opacity-75" />
        <AmbientMatchDiagrams />
        <CountryLandmarkBackdrop country={activeCountry} />
      </div>

      {!savedProfile ? (
        /* Step 1: Smooth Onboarding Card */
        <div className="relative z-10 w-full max-w-[520px] chocolate-burgundy-card rounded-[30px] p-6 sm:p-9 animate-welcome-rise">
          <div className="flex items-center justify-between mb-5">
            <span className="font-display text-lg font-bold text-[#FFF7F3]">
              My<span className="text-[#F3D9B1]">Match</span>
            </span>
            <span className="rounded-full border border-[#F3D9B1]/30 bg-[#24100D]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F3D9B1]">
              {user.role === "MY_MATCH" ? "Kindred Discovery" : "Lifestyle Journal"}
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-[#FFF7F3]">
            Welcome in.
            <span className="block text-[#F3D9B1] mt-1">Tell us who you are.</span>
          </h1>

          <p className="mt-2 font-serif italic text-lg text-[#FFF7F3]/85">
            “More than a match, a meaningful beginning.”
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-400/40 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-100">
              {error}
            </div>
          )}

          <form onSubmit={handleWelcomeSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label
                  htmlFor="display-name"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3D9B1]/85 mb-2"
                >
                  Your Name
                </label>
                <input
                  id="display-name"
                  type="text"
                  required
                  maxLength={50}
                  autoFocus
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="First name"
                  className="chocolate-well w-full rounded-xl border border-[#F3D9B1]/20 px-4 py-3 text-sm text-[#FFF7F3] placeholder:text-[#FFF7F3]/30 focus:border-[#F3D9B1] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="user-age"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3D9B1]/85 mb-2"
                >
                  Age
                </label>
                <input
                  id="user-age"
                  type="number"
                  required
                  min={18}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="24"
                  className="chocolate-well w-full rounded-xl border border-[#F3D9B1]/20 px-4 py-3 text-sm text-[#FFF7F3] placeholder:text-[#FFF7F3]/30 focus:border-[#F3D9B1] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3D9B1]/85 mb-2">
                Identity
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {IDENTITY_OPTIONS.map((option) => {
                  const active = selectedIdentity.id === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedIdentity(option)}
                      className={`rounded-2xl border p-3 text-center transition-all duration-200 cursor-pointer ${
                        active
                          ? "border-[#F3D9B1] bg-[#5E172C]/70 scale-[1.03] shadow-lg"
                          : "border-[#F3D9B1]/15 bg-[#1B0A08]/70 hover:border-[#F3D9B1]/45"
                      }`}
                    >
                      <span className="block text-2xl leading-none mb-1.5" aria-hidden="true">
                        {option.emoji}
                      </span>
                      <span className="block text-xs font-semibold text-[#FFF7F3]">
                        {option.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="country-select"
                className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3D9B1]/85 mb-2"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="h-3.5 w-3.5" />
                  Country
                </span>
                <span className="inline-flex items-center gap-2 text-[#FFF7F3]">
                  <CountryFlag code={selectedCountry.code} className="h-3.5 w-5 rounded-[2px]" />
                  {selectedCountry.name}
                </span>
              </label>
              <select
                id="country-select"
                value={selectedCountry.code}
                onChange={(e) => {
                  const found = COUNTRIES.find((c) => c.code === e.target.value);
                  if (found) setSelectedCountry(found);
                }}
                className="chocolate-well w-full rounded-xl border border-[#F3D9B1]/20 px-4 py-3 text-sm text-[#FFF7F3] focus:border-[#F3D9B1] focus:outline-none cursor-pointer"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-[#24100D] text-[#FFF7F3]">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={saving || !displayName.trim() || !age}
              className="tactile-cta w-full rounded-xl py-3.5 text-sm font-bold tracking-wide transition disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Creating Your Card..." : "Open My Welcome Card"}
            </button>
          </form>
        </div>
      ) : view === "form" ? (
        <StoryProfileForm
          welcome={savedProfile}
          initialData={fullProfile}
          onSaved={(saved) => {
            setFullProfile(saved);
            setView("preview");
          }}
          onCancel={() => setView("card")}
        />
      ) : view === "preview" && fullProfile ? (
        <MatchStoryViewer
          profile={fullProfile}
          onEdit={() => setView("form")}
          onBack={() => setView("card")}
        />
      ) : view === "hub" ? (
        <LifestyleWorkspace onBack={() => setView("card")} />
      ) : (
        /* Step 2: Two Separate Animated Cards Side-by-Side (Welcome Card + Trust Ladder) */
        <div className="relative z-10 w-full max-w-[1140px] 3xl:max-w-[1320px] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* LEFT CARD: Chocolate Brown & Burgundy Personal Welcome Pass */}
          <section className="lg:col-span-7 chocolate-burgundy-card rounded-[32px] p-6 sm:p-9 relative overflow-hidden flex flex-col justify-between animate-welcome-rise">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="animate-shimmer h-full w-1/3 bg-gradient-to-r from-transparent via-[#FFF7F3]/[0.14] to-transparent" />
            </div>

            <div className="relative space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F3D9B1]">
                  <Heart className="h-3.5 w-3.5 text-[#D0ADFF]" />
                  MyMatch Member Pass
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={playPeacefulChime}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#F3D9B1]/25 bg-[#1C0A08]/70 px-3 py-1.5 text-xs font-mono text-[#FFF7F3] hover:bg-[#5E172C]/70 transition cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-[#F3D9B1]" />
                    Chime
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#F3D9B1]/25 bg-[#1C0A08]/80 px-3.5 py-1.5 text-xs font-semibold text-[#FFF7F3] hover:bg-[#5E172C]/80 transition cursor-pointer"
                  >
                    <span aria-hidden="true">💔</span>
                    Sign Out
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="chocolate-well h-20 w-20 rounded-2xl border border-[#F3D9B1]/30 flex items-center justify-center text-4xl shrink-0">
                  {activeIdentity.emoji}
                </div>
                <div>
                  <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#FFF7F3]">
                    Welcome, <span className="text-[#F3D9B1]">{savedProfile.displayName}</span>
                  </h1>
                  <p className="mt-1.5 font-serif italic text-lg text-[#FFF7F3]/90">
                    More than a match, a meaningful beginning.
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#F3D9B1]/70">{user.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="chocolate-well rounded-2xl border border-[#F3D9B1]/15 p-3.5">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#F3D9B1]/70">
                    Country
                  </span>
                  <div className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-[#FFF7F3]">
                    <CountryFlag code={activeCountry.code} />
                    <span className="truncate">{activeCountry.name}</span>
                  </div>
                </div>

                <div className="chocolate-well rounded-2xl border border-[#F3D9B1]/15 p-3.5">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#F3D9B1]/70">
                    Identity &amp; Age
                  </span>
                  <p className="mt-1.5 text-sm font-semibold text-[#FFF7F3]">
                    {activeIdentity.label} • {savedProfile.age}
                  </p>
                </div>

                <div className="col-span-2 sm:col-span-1 chocolate-well rounded-2xl border border-[#F3D9B1]/15 p-3.5">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#F3D9B1]/70">
                    Circle Role
                  </span>
                  <p className="mt-1.5 text-sm font-semibold text-[#F3D9B1]">{user.role}</p>
                </div>
              </div>

              {/* Action Buttons to Complete Story / Preview As Match */}
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setView("form")}
                  className="tactile-cta inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold cursor-pointer"
                >
                  <FileEdit className="h-4 w-4" />
                  {fullProfile ? "Edit My Story" : "Complete My Story"}
                </button>
                {fullProfile && (
                  <button
                    type="button"
                    onClick={() => setView("preview")}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#F3D9B1]/30 bg-[#1C0A08]/80 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#FFF7F3] hover:bg-[#5E172C]/70 transition cursor-pointer"
                  >
                    <Eye className="h-4 w-4 text-[#F3D9B1]" />
                    Preview As Match
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setView("hub")}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D0ADFF]/35 bg-[#210D35]/80 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#D0ADFF] hover:bg-[#31154D] transition cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  Lifestyle Hub
                </button>
              </div>
            </div>

            {/* Unique Member ID Bar */}
            <div className="relative mt-6 chocolate-well rounded-2xl border border-[#F3D9B1]/25 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F3D9B1]/80">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#2E8B6A]" />
                  Unique Personal ID
                </span>
                <p className="mt-1 font-mono text-base sm:text-lg font-semibold tracking-wider text-[#FFF7F3]">
                  {savedProfile.uniqueMemberId}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyId}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#F3D9B1]/30 bg-[#5E172C]/60 px-3.5 py-2 text-xs font-mono text-[#FFF7F3] hover:bg-[#5E172C] transition cursor-pointer"
              >
                {copiedId ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedId ? "Copied" : "Copy ID"}
              </button>
            </div>
          </section>

          {/* RIGHT CARD: Separate Animated Trust Ladder Panel */}
          <section
            style={{ animationDelay: "140ms" }}
            className="lg:col-span-5 sanctuary-card rounded-[32px] p-6 sm:p-8 flex flex-col justify-between animate-welcome-rise"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D0ADFF]">
                  Your Trust Ladder
                </p>
                <Sparkles className="h-4 w-4 text-[#D0ADFF]" />
              </div>

              <div className="space-y-3">
                {TRUST_TIERS.map((tier, idx) => (
                  <div
                    key={tier.level}
                    style={{ animationDelay: `${220 + idx * 95}ms` }}
                    className="recessed-well rounded-2xl border border-[#D0ADFF]/15 p-4 animate-welcome-rise hover:border-[#D0ADFF]/45 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-[#D0ADFF]">{tier.level}</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#2E8B6A]" />
                    </div>
                    <p className="mt-1 font-display text-sm font-semibold text-[#FFF7F3]">
                      {tier.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#FFF7F3]/65 leading-relaxed">{tier.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-5 font-serif italic text-sm text-[#D0ADFF]/80 text-center">
              “You control every reveal as trust grows.”
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
