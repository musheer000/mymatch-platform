import { useEffect, useState } from "react";
import { Briefcase, Eye, GraduationCap, Heart, Lock, Phone, MapPin, Ruler, Scale, Sparkles } from "lucide-react";
import { FullProfileData, profileApi } from "../api/profileApi";
import { COUNTRIES } from "../data/countries";
import CountryFlag from "./CountryFlag";

interface MatchStoryViewerProps {
  profile: FullProfileData;
  onEdit: () => void;
  onBack: () => void;
}

type ChapterTab = "vibe" | "story" | "gallery";

export default function MatchStoryViewer({ profile, onEdit, onBack }: MatchStoryViewerProps) {
  const [tier, setTier] = useState(1);
  const [viewData, setViewData] = useState<FullProfileData>(profile);
  const [tab, setTab] = useState<ChapterTab>("vibe");

  useEffect(() => {
    profileApi
      .previewByTrustTier(tier)
      .then(setViewData)
      .catch(() => setViewData(profile));
  }, [tier, profile]);

  const country = COUNTRIES.find((c) => c.code === viewData.countryCode) ?? COUNTRIES[0];
  const s = viewData.story;

  return (
    <div className="relative z-10 w-full max-w-[1140px] 3xl:max-w-[1320px] space-y-5 animate-welcome-rise">
      {/* Top Trust-Tier Simulator Bar */}
      <div className="sanctuary-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-mono text-[#D0ADFF]">
          <Eye className="h-4 w-4" />
          <span>Match Preview Mode — Simulate Trust Tier:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[1, 2, 3, 4].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTier(t)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs transition cursor-pointer ${
                tier === t
                  ? "bg-[#F3D9B1] text-[#210D35] font-bold"
                  : "border border-[#D0ADFF]/20 bg-[#090311]/70 text-[#FFF7F3]/75"
              }`}
            >
              Tier 0{t}
            </button>
          ))}
          <button
            type="button"
            onClick={onEdit}
            className="rounded-lg border border-[#F3D9B1]/30 px-3 py-1.5 text-xs font-semibold text-[#F3D9B1] cursor-pointer"
          >
            Edit Story
          </button>
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#FFF7F3]/80 cursor-pointer"
          >
            Welcome Card
          </button>
        </div>
      </div>

      {/* Interactive Split Match Card (Visual & Animated — Not a Wall of Text) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Standing Photo Hero + Vital Chips */}
        <div className="lg:col-span-5 chocolate-burgundy-card rounded-[30px] p-5 flex flex-col justify-between">
          <div className="relative overflow-hidden rounded-2xl border border-[#F3D9B1]/25">
            <img
              src={viewData.standingPhoto}
              alt={s.firstName}
              className="h-[360px] sm:h-[420px] w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#160705] via-[#160705]/70 to-transparent p-5">
              <div className="flex items-center gap-2 mb-1">
                <CountryFlag code={country.code} />
                <span className="font-mono text-[11px] text-[#F3D9B1]">{country.name}</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#FFF7F3]">
                {s.firstName} {s.lastName ?? ""} <span className="text-[#F3D9B1]">({s.nickName})</span>
              </h2>
              <p className="font-mono text-xs text-[#FFF7F3]/80 mt-0.5">
                Age {viewData.age} • {viewData.uniqueMemberId}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
            <div className="chocolate-well rounded-xl p-2.5">
              <Ruler className="h-3.5 w-3.5 text-[#F3D9B1] mx-auto mb-1" />
              <p className="font-mono text-xs text-[#FFF7F3]">{s.heightCm} cm</p>
            </div>
            <div className="chocolate-well rounded-xl p-2.5">
              <Scale className="h-3.5 w-3.5 text-[#F3D9B1] mx-auto mb-1" />
              <p className="font-mono text-xs text-[#FFF7F3]">{s.weightKg} kg</p>
            </div>
            <div className="chocolate-well rounded-xl p-2.5">
              <Sparkles className="h-3.5 w-3.5 text-[#F3D9B1] mx-auto mb-1" />
              <p className="font-mono text-xs text-[#FFF7F3] truncate">{s.feelingMood}</p>
            </div>
          </div>
        </div>

        {/* Right: Interactive Chapter Deck */}
        <div className="lg:col-span-7 sanctuary-card rounded-[30px] p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="recessed-well grid grid-cols-3 gap-1.5 rounded-2xl p-1.5 mb-6">
              {([
                { id: "vibe", label: "Vibe & Roots" },
                { id: "story", label: "Life & Trust" },
                { id: "gallery", label: `Favorites (${viewData.favoritePhotos.length})` },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`rounded-xl py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    tab === t.id ? "bg-[#31154D] text-[#FFF7F3]" : "text-[#D0ADFF]/70"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === "vibe" && (
              <div className="space-y-4 animate-welcome-rise">
                <div className="recessed-well rounded-2xl p-4 border border-[#D0ADFF]/15">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D0ADFF]">
                    Today’s Feeling
                  </span>
                  <p className="mt-1 font-serif italic text-xl text-[#FFF7F3]">
                    {s.feelingMood} — “{s.feelingNote}”
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="recessed-well rounded-2xl p-4">
                    <Briefcase className="h-4 w-4 text-[#D0ADFF] mb-1.5" />
                    <p className="font-mono text-[10px] uppercase text-[#D0ADFF]/75">Profession</p>
                    <p className="text-sm font-semibold text-[#FFF7F3] mt-0.5">{s.jobDesignation}</p>
                  </div>
                  <div className="recessed-well rounded-2xl p-4">
                    <GraduationCap className="h-4 w-4 text-[#D0ADFF] mb-1.5" />
                    <p className="font-mono text-[10px] uppercase text-[#D0ADFF]/75">College Life</p>
                    <p className="text-sm font-semibold text-[#FFF7F3] mt-0.5">{s.collegeLife}</p>
                  </div>
                </div>

                <div className="recessed-well rounded-2xl p-4">
                  <p className="font-mono text-[10px] uppercase text-[#D0ADFF]/75">Culture &amp; About</p>
                  <p className="text-xs font-mono text-[#F3D9B1] mt-1">{s.culture}</p>
                  <p className="text-sm text-[#FFF7F3]/85 mt-2 leading-relaxed">{s.aboutSelf}</p>
                </div>
              </div>
            )}

            {tab === "story" && (
              <div className="space-y-4 animate-welcome-rise">
                <div className="recessed-well rounded-2xl p-4">
                  <Heart className="h-4 w-4 text-[#8F2447] mb-1.5" />
                  <p className="font-mono text-[10px] uppercase text-[#D0ADFF]/75">Present Chapter</p>
                  <p className="text-sm text-[#FFF7F3]/90 mt-1 leading-relaxed">{s.presentStory}</p>
                </div>

                {/* Sensitive Trust-Gated Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="recessed-well rounded-2xl p-4 border border-[#D0ADFF]/15">
                    <div className="flex items-center justify-between text-xs font-mono text-[#D0ADFF]">
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Address</span>
                      {!s.address && <Lock className="h-3.5 w-3.5 text-[#8F2447]" />}
                    </div>
                    <p className="mt-1.5 text-sm text-[#FFF7F3]">
                      {s.address ?? `Locked (Needs Tier 0${viewData.privacy.addressTier})`}
                    </p>
                  </div>

                  <div className="recessed-well rounded-2xl p-4 border border-[#D0ADFF]/15">
                    <div className="flex items-center justify-between text-xs font-mono text-[#D0ADFF]">
                      <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> Phone</span>
                      {!s.phoneNumber && <Lock className="h-3.5 w-3.5 text-[#8F2447]" />}
                    </div>
                    <p className="mt-1.5 text-sm text-[#FFF7F3]">
                      {s.phoneNumber ?? `Locked (Needs Tier 0${viewData.privacy.phoneTier})`}
                    </p>
                  </div>
                </div>

                <div className="recessed-well rounded-2xl p-4 border border-[#D0ADFF]/15 flex items-center justify-between">
                  <span className="font-mono text-xs text-[#D0ADFF]">Optional History</span>
                  <span className="text-sm text-[#FFF7F3]">
                    {s.bodyCount != null || s.breakupsCount != null
                      ? `Body Count: ${s.bodyCount ?? "—"} • Breakups: ${s.breakupsCount ?? "—"}`
                      : `Locked / Private (Tier 0${viewData.privacy.historyTier})`}
                  </span>
                </div>
              </div>
            )}

            {tab === "gallery" && (
              <div className="animate-welcome-rise">
                {viewData.favoritePhotos.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {viewData.favoritePhotos.map((src, idx) => (
                      <img
                        key={idx}
                        src={src}
                        alt={`Favorite ${idx + 1}`}
                        className="h-44 w-full object-cover rounded-2xl border border-[#D0ADFF]/20"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="recessed-well rounded-2xl p-10 text-center space-y-2">
                    <Lock className="h-6 w-6 text-[#D0ADFF] mx-auto" />
                    <p className="text-sm text-[#FFF7F3]/80">
                      Favorite moments are locked until Tier 0{viewData.privacy.favoritesTier}.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="mt-6 font-serif italic text-sm text-[#D0ADFF]/80 text-center">
            “Switch Trust Tiers above to see what your match unlocks.”
          </p>
        </div>
      </div>
    </div>
  );
}
