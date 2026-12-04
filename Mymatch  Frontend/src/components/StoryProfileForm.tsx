import { ChangeEvent, FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, Camera, CheckCircle2, Lock, Plus, ShieldAlert, Trash2 } from "lucide-react";
import { FullProfileData, PrivacyControls, profileApi, SavedWelcomeProfile, StoryDetails } from "../api/profileApi";
import { compressImageFile } from "../utils/imageCompress";
import EmojiCompanion from "./EmojiCompanion";

interface StoryProfileFormProps {
  welcome: SavedWelcomeProfile;
  initialData: FullProfileData | null;
  onSaved: (saved: FullProfileData) => void;
  onCancel: () => void;
}

const MOODS = [
  { emoji: "😌", label: "Peaceful" },
  { emoji: "✨", label: "Inspired" },
  { emoji: "🔥", label: "Driven" },
  { emoji: "🥰", label: "Hopeful" },
  { emoji: "☕", label: "Cozy" },
  { emoji: "💪", label: "Energized" },
];

const TIER_CHOICES = [
  { value: 5, label: "Only Me (Hidden)" },
  { value: 2, label: "Tier 02+" },
  { value: 3, label: "Tier 03+" },
  { value: 4, label: "Tier 04 (Kindred)" },
];

export default function StoryProfileForm({
  welcome,
  initialData,
  onSaved,
  onCancel,
}: StoryProfileFormProps) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [firstName, setFirstName] = useState(initialData?.story.firstName ?? welcome.displayName);
  const [lastName, setLastName] = useState(initialData?.story.lastName ?? "");
  const [nickName, setNickName] = useState(initialData?.story.nickName ?? "");
  const [heightCm, setHeightCm] = useState(String(initialData?.story.heightCm ?? ""));
  const [weightKg, setWeightKg] = useState(String(initialData?.story.weightKg ?? ""));
  const [aboutSelf, setAboutSelf] = useState(initialData?.story.aboutSelf ?? "");

  const [jobDesignation, setJobDesignation] = useState(initialData?.story.jobDesignation ?? "");
  const [collegeLife, setCollegeLife] = useState(initialData?.story.collegeLife ?? "");
  const [culture, setCulture] = useState(initialData?.story.culture ?? "");
  const [presentStory, setPresentStory] = useState(initialData?.story.presentStory ?? "");
  const [feelingMood, setFeelingMood] = useState(initialData?.story.feelingMood ?? "✨ Inspired");
  const [feelingNote, setFeelingNote] = useState(initialData?.story.feelingNote ?? "");

  const [bodyCount, setBodyCount] = useState(
    initialData?.story.bodyCount != null ? String(initialData.story.bodyCount) : ""
  );
  const [breakupsCount, setBreakupsCount] = useState(
    initialData?.story.breakupsCount != null ? String(initialData.story.breakupsCount) : ""
  );
  const [address, setAddress] = useState(initialData?.story.address ?? "");
  const [phoneNumber, setPhoneNumber] = useState(initialData?.story.phoneNumber ?? "");

  const [privacy, setPrivacy] = useState<PrivacyControls>(
    initialData?.privacy ?? {
      addressTier: 5,
      phoneTier: 5,
      historyTier: 4,
      favoritesTier: 2,
    }
  );

  const [standingPhoto, setStandingPhoto] = useState(initialData?.standingPhoto ?? "");
  const [favoritePhotos, setFavoritePhotos] = useState<string[]>(initialData?.favoritePhotos ?? []);
  const [termsAccepted, setTermsAccepted] = useState(initialData?.termsAccepted ?? false);

  const moodEmoji = feelingMood.split(" ")[0] || "✨";

  const handleStandingUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressImageFile(file);
      setStandingPhoto(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load photo");
    }
  };

  const handleFavoriteUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || favoritePhotos.length >= 4) return;
    setError(null);
    try {
      const compressed = await compressImageFile(file);
      setFavoritePhotos((prev) => [...prev, compressed]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load photo");
    }
  };

  const validateStep = (): boolean => {
    setError(null);
    if (step === 0) {
      if (!firstName.trim() || !lastName.trim() || !nickName.trim()) {
        setError("First Name, Last Name, and Nick Name are required.");
        return false;
      }
      const h = Number(heightCm);
      const w = Number(weightKg);
      if (Number.isNaN(h) || h < 100 || h > 250 || Number.isNaN(w) || w < 30 || w > 250) {
        setError("Enter valid Height (100–250 cm) and Weight (30–250 kg).");
        return false;
      }
      if (!aboutSelf.trim()) {
        setError("Please write a short introduction about yourself.");
        return false;
      }
    } else if (step === 1) {
      if (!jobDesignation.trim() || !collegeLife.trim() || !culture.trim() || !presentStory.trim() || !feelingNote.trim()) {
        setError("Job, College Life, Culture, Present Story, and Today's Feeling are required.");
        return false;
      }
    } else if (step === 2) {
      if (!standingPhoto) {
        setError("One unfiltered full-body standing photo with 100% visible face is mandatory.");
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateStep()) return;
    if (!termsAccepted) {
      setError("Please accept the Privacy, Challenges & Terms Pledge to publish your card.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const story: StoryDetails = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        nickName: nickName.trim(),
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        aboutSelf: aboutSelf.trim(),
        jobDesignation: jobDesignation.trim(),
        collegeLife: collegeLife.trim(),
        culture: culture.trim(),
        presentStory: presentStory.trim(),
        feelingMood,
        feelingNote: feelingNote.trim(),
        bodyCount: bodyCount.trim() ? Number(bodyCount) : null,
        breakupsCount: breakupsCount.trim() ? Number(breakupsCount) : null,
        address: address.trim() || null,
        phoneNumber: phoneNumber.trim() || null,
      };
      const saved = await profileApi.saveFullProfile({
        story,
        privacy,
        standingPhoto,
        favoritePhotos,
        termsAccepted,
      });
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative z-10 w-full max-w-[1160px] 3xl:max-w-[1340px] grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <EmojiCompanion section={step} moodEmoji={moodEmoji} name={welcome.displayName} />

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-8 sanctuary-card rounded-[30px] p-6 sm:p-8 flex flex-col justify-between animate-welcome-rise"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D0ADFF]">
                Step {step + 1} of 4
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#FFF7F3]">
                {step === 0 && "Identity, Build & About You"}
                {step === 1 && "Career, College, Culture & Feeling"}
                {step === 2 && "Standing Photo & Favorite Moments"}
                {step === 3 && "Sensitive Privacy, Challenges & Terms"}
              </h2>
            </div>

            <button
              type="button"
              onClick={onCancel}
              className="text-xs font-mono text-[#D0ADFF]/75 hover:text-[#FFF7F3] cursor-pointer"
            >
              ← Back to Card
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-100">
              {error}
            </div>
          )}

          {step === 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={50}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={50}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                    Nick Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={nickName}
                    onChange={(e) => setNickName(e.target.value)}
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                    Height (cm) *
                  </label>
                  <input
                    type="number"
                    required
                    min={100}
                    max={250}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    placeholder="174"
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                    Weight (kg) *
                  </label>
                  <input
                    type="number"
                    required
                    min={30}
                    max={250}
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="68"
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                  About Yourself *
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={800}
                  value={aboutSelf}
                  onChange={(e) => setAboutSelf(e.target.value)}
                  placeholder="Who are you when nobody is watching? Your values, passions, and energy..."
                  className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                    Job Designation *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={jobDesignation}
                    onChange={(e) => setJobDesignation(e.target.value)}
                    placeholder="Product Designer / Software Engineer"
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                    Culture &amp; Roots *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={culture}
                    onChange={(e) => setCulture(e.target.value)}
                    placeholder="Hyderabadi · Minimalist · Art & Chai"
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                  College Life *
                </label>
                <input
                  type="text"
                  required
                  maxLength={150}
                  value={collegeLife}
                  onChange={(e) => setCollegeLife(e.target.value)}
                  placeholder="University, degree, late-night campus memories..."
                  className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                  Present Story *
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={600}
                  value={presentStory}
                  onChange={(e) => setPresentStory(e.target.value)}
                  placeholder="What chapter of life are you living right now?"
                  className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                />
              </div>

              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-2">
                  Current Feeling *
                </span>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {MOODS.map((m) => {
                    const val = `${m.emoji} ${m.label}`;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setFeelingMood(val)}
                        className={`rounded-full border px-3 py-1.5 text-xs transition cursor-pointer ${
                          feelingMood === val
                            ? "border-[#D0ADFF] bg-[#D0ADFF]/20 text-[#FFF7F3]"
                            : "border-[#D0ADFF]/15 bg-[#090311]/60 text-[#FFF7F3]/70"
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={feelingNote}
                  onChange={(e) => setFeelingNote(e.target.value)}
                  placeholder="One line about how you feel today..."
                  className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#F3D9B1]/30 bg-[#24100D]/60 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#FFF7F3]">
                      Full-Body Standing Photo (Mandatory) *
                    </p>
                    <p className="text-xs text-[#F3D9B1]/80">
                      100% full face visible · Zero filters · Natural lighting
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#F3D9B1] px-3.5 py-2 text-xs font-bold text-[#210D35] cursor-pointer">
                    <Camera className="h-3.5 w-3.5" />
                    {standingPhoto ? "Change Photo" : "Upload Standing Photo"}
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleStandingUpload} className="hidden" />
                  </label>
                </div>

                {standingPhoto && (
                  <img
                    src={standingPhoto}
                    alt="Unfiltered standing preview"
                    className="h-48 w-36 object-cover rounded-xl border border-[#F3D9B1]/30"
                  />
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80">
                    Favorite Pics (Up to 4)
                  </span>
                  {favoritePhotos.length < 4 && (
                    <label className="inline-flex items-center gap-1 text-xs font-mono text-[#D0ADFF] cursor-pointer hover:text-[#FFF7F3]">
                      <Plus className="h-3.5 w-3.5" />
                      Add Favorite Pic
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFavoriteUpload} className="hidden" />
                    </label>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {favoritePhotos.map((src, idx) => (
                    <div key={idx} className="relative group">
                      <img src={src} alt={`Favorite ${idx + 1}`} className="h-28 w-full object-cover rounded-xl border border-[#D0ADFF]/20" />
                      <button
                        type="button"
                        onClick={() => setFavoritePhotos((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1.5 right-1.5 rounded-full bg-black/70 p-1 text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                    Body Count (Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={200}
                    value={bodyCount}
                    onChange={(e) => setBodyCount(e.target.value)}
                    placeholder="Leave blank if private"
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                    Number of Breakups (Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={breakupsCount}
                    onChange={(e) => setBreakupsCount(e.target.value)}
                    placeholder="Leave blank if private"
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                    Home Address (Sensitive)
                  </label>
                  <input
                    type="text"
                    maxLength={250}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="City / Street (controlled below)"
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-1.5">
                    Phone Number (Sensitive)
                  </label>
                  <input
                    type="tel"
                    maxLength={30}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91 ... (controlled below)"
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
                  />
                </div>
              </div>

              {/* Per-Field Trust Ladder Visibility */}
              <div className="recessed-well rounded-2xl border border-[#D0ADFF]/15 p-4 space-y-2.5">
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#D0ADFF]">
                  <Lock className="h-3.5 w-3.5" />
                  Who Can See Sensitive Data?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { key: "addressTier" as const, label: "Address Visibility" },
                    { key: "phoneTier" as const, label: "Phone Number Visibility" },
                    { key: "historyTier" as const, label: "Body Count & Breakups" },
                    { key: "favoritesTier" as const, label: "Favorite Pics Gallery" },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#FFF7F3]/80">{item.label}</span>
                      <select
                        value={privacy[item.key]}
                        onChange={(e) =>
                          setPrivacy((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))
                        }
                        className="rounded-lg border border-[#D0ADFF]/20 bg-[#160928] px-2 py-1 text-xs text-[#FFF7F3]"
                      >
                        {TIER_CHOICES.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* Challenges, Privacy & Terms Pledge */}
              <div className="rounded-2xl border border-[#8F2447]/45 bg-[#24100D]/60 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F3D9B1]">
                  <ShieldAlert className="h-4 w-4" />
                  MyMatch Challenges, Privacy &amp; Terms Pledge
                </div>
                <p className="text-[11px] text-[#FFF7F3]/75 leading-relaxed">
                  1) Your standing photo must be unfiltered with 100% full face visible. 2) Respect every
                  member’s Trust Ladder locks—no screenshots or harassment. 3) Sensitive fields stay
                  encrypted and hidden until you grant the matching Trust Tier.
                </p>
                <label className="flex items-center gap-2.5 text-xs text-[#FFF7F3] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="h-4 w-4 accent-[#D0ADFF]"
                  />
                  I accept the Privacy Security Rules, Community Challenges &amp; Terms &amp; Conditions.
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="mt-6 pt-4 border-t border-[#D0ADFF]/15 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => { setError(null); setStep((s) => s - 1); }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D0ADFF]/20 px-4 py-2.5 text-xs font-semibold text-[#FFF7F3] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Previous
            </button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => { if (validateStep()) setStep((s) => s + 1); }}
              className="tactile-cta inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold cursor-pointer"
            >
              Next Chapter
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={saving}
              className="tactile-cta inline-flex items-center gap-1.5 rounded-xl px-6 py-2.5 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {saving ? "Saving..." : "Publish My Match Card"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
