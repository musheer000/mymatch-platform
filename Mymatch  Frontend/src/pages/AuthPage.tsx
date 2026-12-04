import { FormEvent, useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Dumbbell,
  Eye,
  EyeOff,
  Globe2,
  Heart,
  Shirt,
  Sparkles,
  UserCheck,
  Utensils,
} from "lucide-react";
import { authApi, OtpPurpose, UserProfile, UserRole } from "../api/authApi";
import AmbientMatchDiagrams from "../components/AmbientMatchDiagrams";
import OtpInputGrid from "../components/OtpInputGrid";
import PasswordStrengthMeter from "../components/PasswordStrengthMeter";

interface AuthPageProps {
  onAuthenticated: (user: UserProfile) => void;
}

type Step = "CREDENTIALS" | "OTP";

const BOOK_QUOTES = [
  {
    quote: "Let yourself be silently drawn by the strange pull of what you really love.",
    author: "Rumi",
    theme: "Heart & Humanity",
  },
  {
    quote: "Style is a way to say who you are without having to speak.",
    author: "Rachel Zoe",
    theme: "Fashion & Presence",
  },
  {
    quote: "One cannot think well, love well, sleep well, if one has not dined well.",
    author: "Virginia Woolf — A Room of One's Own",
    theme: "Food & Culture",
  },
  {
    quote: "The privilege of a lifetime is to become who you truly are.",
    author: "Carl Jung",
    theme: "Fitness & Self",
  },
];

const LIFESTYLE_PILLARS = [
  { label: "Humanity", caption: "Real warmth", icon: Globe2, dot: "bg-[#D0ADFF]" },
  { label: "Love", caption: "Earned slowly", icon: Heart, dot: "bg-[#8F2447]" },
  { label: "Fashion", caption: "Mood in fabric", icon: Shirt, dot: "bg-[#D0ADFF]" },
  { label: "Food", caption: "Shared tables", icon: Utensils, dot: "bg-[#2E8B6A]" },
  { label: "Culture", caption: "Living stories", icon: BookOpen, dot: "bg-[#8F2447]" },
  { label: "Fitness", caption: "Quiet discipline", icon: Dumbbell, dot: "bg-[#2E8B6A]" },
];

const CHAPTERS = ["01 Rhythm", "02 Style", "03 Moments", "04 Beginning"];

export default function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [step, setStep] = useState<Step>("CREDENTIALS");
  const [otpPurpose, setOtpPurpose] = useState<OtpPurpose>("REGISTRATION");
  const [quoteIdx, setQuoteIdx] = useState(0);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>("USER");
  const [otpCode, setOtpCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(300);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % BOOK_QUOTES.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (step !== "OTP" || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, secondsLeft]);

  const resetMessages = () => {
    setError(null);
    setInfo(null);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const handleCredentialsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      if (mode === "register") {
        const res = await authApi.register(email.trim(), password, role);
        setOtpPurpose("REGISTRATION");
        setSecondsLeft(300);
        setInfo(res.message);
        setStep("OTP");
      } else {
        const res = await authApi.login(email.trim(), password);
        if (res.mfaRequired) {
          setOtpPurpose(res.message.toLowerCase().includes("2-step") ? "LOGIN_MFA" : "REGISTRATION");
          setSecondsLeft(300);
          setInfo(res.message);
          setStep("OTP");
        } else if (res.user) {
          onAuthenticated(res.user);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      if (otpPurpose === "LOGIN_MFA") {
        const res = await authApi.login(email.trim(), password, otpCode.trim());
        if (res.user) {
          onAuthenticated(res.user);
        }
      } else {
        await authApi.verifyOtp(email.trim(), otpCode.trim(), "REGISTRATION");
        setStep("CREDENTIALS");
        setMode("login");
        setOtpCode("");
        setInfo("Email verified. Welcome to MyMatch.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const activeQuote = BOOK_QUOTES[quoteIdx];

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden text-[#FFF7F3] flex items-center justify-center px-4 py-6 sm:px-6 md:px-10 lg:px-12">
      {/* Futuristic Perspective Grid + Ambient Match Diagrams + Soft Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="constellation-grid absolute inset-0" />
        <AmbientMatchDiagrams />
        <div className="absolute -top-48 -right-36 h-[540px] w-[540px] rounded-full bg-[#D0ADFF]/[0.11] blur-[160px]" />
        <div className="absolute top-1/3 -left-40 h-[400px] w-[400px] rounded-full bg-[#7C1D3A]/[0.15] blur-[150px]" />
        <div className="absolute -bottom-44 right-1/4 h-[360px] w-[360px] rounded-full bg-[#1B5E46]/[0.12] blur-[150px]" />
      </div>

      {/* Responsive Container: Mobile -> Tablet/iPad -> PC -> Ultra-HD 4K */}
      <div className="relative z-10 w-full max-w-[460px] lg:max-w-[1100px] 2xl:max-w-[1260px] 3xl:max-w-[1400px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Editorial Storytelling Column */}
        <section className="hidden lg:flex lg:col-span-6 flex-col justify-between space-y-6 pr-4">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D0ADFF]/25 bg-[#210D35]/85 px-4 py-1.5 text-[11px] font-mono uppercase tracking-[0.22em] text-[#D0ADFF]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2E8B6A]" />
              MyMatch • Beyond Surface
            </div>

            <h1 className="font-display text-3xl xl:text-[42px] 2xl:text-[48px] font-bold leading-[1.1] tracking-tight text-[#FFF7F3]">
              Wear your truth.
              <span className="block text-[#D0ADFF]">Find your rhythm.</span>
            </h1>

            <p className="font-serif italic text-xl xl:text-2xl text-[#FFF7F3]/95 tracking-wide">
              “More than a match, a meaningful beginning.”
            </p>

            <p className="max-w-lg text-sm leading-relaxed text-[#FFF7F3]/70">
              A quiet rebellion against shallow swipes. Share your daily plan, your outfit, your
              favorite table, and your culture—and let someone earn the deeper chapters of your life.
            </p>
          </div>

          {/* Futuristic 4-Chapter Horizon Strip */}
          <div className="flex items-center gap-2 max-w-lg">
            {CHAPTERS.map((chap, idx) => (
              <div
                key={chap}
                className="flex-1 rounded-lg border border-[#D0ADFF]/15 bg-[#090311]/70 px-2.5 py-1.5 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-[#D0ADFF]/80"
              >
                <span className={idx === 3 ? "text-[#FFF7F3]" : ""}>{chap}</span>
              </div>
            ))}
          </div>

          {/* Rotating Literary Quote Card */}
          <div className="tactile-surface rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D0ADFF]">
                {activeQuote.theme}
              </span>
              <div className="flex items-center gap-1.5">
                {BOOK_QUOTES.map((q, idx) => (
                  <button
                    key={q.author}
                    type="button"
                    aria-label={`Show quote ${idx + 1}`}
                    onClick={() => setQuoteIdx(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === quoteIdx ? "w-6 bg-[#D0ADFF]" : "w-1.5 bg-[#FFF7F3]/20"
                    }`}
                  />
                ))}
              </div>
            </div>

            <blockquote className="font-serif italic text-xl xl:text-[22px] leading-snug text-[#FFF7F3]">
              “{activeQuote.quote}”
            </blockquote>
            <p className="text-[11px] font-mono text-[#D0ADFF]/75">— {activeQuote.author}</p>
          </div>

          {/* 6 Lifestyle Pillars with Micro-Captions */}
          <div className="grid grid-cols-3 gap-2.5 max-w-lg">
            {LIFESTYLE_PILLARS.map(({ label, caption, icon: Icon, dot }) => (
              <div
                key={label}
                className="recessed-well rounded-xl border border-[#D0ADFF]/12 px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FFF7F3]">
                    <Icon className="h-3.5 w-3.5 text-[#D0ADFF] shrink-0" />
                    <span>{label}</span>
                  </div>
                  <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                </div>
                <p className="mt-1 text-[10px] font-mono text-[#FFF7F3]/55">{caption}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Right Tactile Card */}
        <section className="lg:col-span-6 w-full max-w-[460px] mx-auto lg:ml-auto">
          <div className="tactile-surface rounded-[28px] p-6 sm:p-8 md:p-9">
            <div className="flex items-center justify-between mb-5">
              <span className="font-display text-lg font-bold tracking-tight text-[#FFF7F3]">
                My<span className="text-[#D0ADFF]">Match</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#D0ADFF]/75">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2E8B6A]" />
                Private Circle
              </span>
            </div>

            <div className="mb-6">
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#FFF7F3]">
                {step === "OTP"
                  ? "A Note In Your Inbox"
                  : mode === "login"
                  ? "Step Into Your World"
                  : "Write Your First Chapter"}
              </h2>
              <p className="mt-1.5 font-serif italic text-base sm:text-lg text-[#D0ADFF]/90">
                {step === "OTP"
                  ? `Enter the 6-digit code sent to ${email}.`
                  : "More than a match, a meaningful beginning."}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-[#8F2447]/60 bg-[#5A142A]/50 px-3.5 py-2.5 text-xs sm:text-sm text-[#FFF7F3]"
              >
                {error}
              </div>
            )}

            {info && (
              <div className="mb-5 rounded-xl border border-[#2E8B6A]/45 bg-[#113D2E]/50 px-3.5 py-2.5 text-xs sm:text-sm text-[#FFF7F3]">
                {info}
              </div>
            )}

            {step === "CREDENTIALS" ? (
              <>
                <div className="recessed-well grid grid-cols-2 gap-1.5 rounded-2xl border border-[#D0ADFF]/12 p-1.5 mb-6">
                  {(["login", "register"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setMode(tab);
                        resetMessages();
                      }}
                      className={`rounded-xl py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        mode === tab
                          ? "bg-[#210D35] text-[#FFF7F3] border border-[#D0ADFF]/25 shadow-md"
                          : "text-[#D0ADFF]/60 hover:text-[#FFF7F3]"
                      }`}
                    >
                      {tab === "login" ? "Sign In" : "Create Account"}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="email"
                      className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-2"
                    >
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      maxLength={254}
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="recessed-well w-full rounded-xl border border-[#D0ADFF]/15 px-4 py-3 text-sm text-[#FFF7F3] placeholder:text-[#D0ADFF]/30 focus:border-[#D0ADFF]/70 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="password"
                      className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-2"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={mode === "register" ? 12 : 1}
                        maxLength={128}
                        autoComplete={mode === "register" ? "new-password" : "current-password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="recessed-well w-full rounded-xl border border-[#D0ADFF]/15 px-4 py-3 pr-11 text-sm text-[#FFF7F3] placeholder:text-[#D0ADFF]/30 focus:border-[#D0ADFF]/70 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#D0ADFF]/65 hover:text-[#FFF7F3] p-1 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {mode === "register" && <PasswordStrengthMeter password={password} />}
                  </div>

                  {mode === "register" && (
                    <div className="pt-1">
                      <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#D0ADFF]/80 mb-2">
                        Choose Your Experience
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setRole("USER")}
                          className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                            role === "USER"
                              ? "border-[#D0ADFF] bg-[#210D35]/90"
                              : "border-[#D0ADFF]/15 bg-[#090311]/70 hover:border-[#D0ADFF]/40"
                          }`}
                        >
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#FFF7F3]">
                            <UserCheck className="h-4 w-4 text-[#D0ADFF]" />
                            Lifestyle Journal
                          </div>
                          <p className="mt-1 text-[11px] text-[#FFF7F3]/65 leading-snug">
                            Daily plans, fits &amp; candid moments
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => setRole("MY_MATCH")}
                          className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                            role === "MY_MATCH"
                              ? "border-[#D0ADFF] bg-[#210D35]/90"
                              : "border-[#D0ADFF]/15 bg-[#090311]/70 hover:border-[#D0ADFF]/40"
                          }`}
                        >
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#FFF7F3]">
                            <Sparkles className="h-4 w-4 text-[#D0ADFF]" />
                            Kindred Discovery
                          </div>
                          <p className="mt-1 text-[11px] text-[#FFF7F3]/65 leading-snug">
                            Curated by taste, culture &amp; energy
                          </p>
                        </button>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="tactile-cta mt-2 w-full rounded-xl py-3.5 text-sm font-bold tracking-wide transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {loading ? "Please wait..." : mode === "login" ? "Enter MyMatch" : "Begin & Send Code"}
                  </button>
                </form>
              </>
            ) : (
              <form onSubmit={handleOtpSubmit} className="space-y-5">
                <OtpInputGrid value={otpCode} onChange={setOtpCode} disabled={loading} />

                <div className="flex items-center justify-between text-xs font-mono text-[#D0ADFF]/75">
                  <span>Code valid for</span>
                  <span className={secondsLeft < 60 ? "text-rose-300" : "text-[#FFF7F3]"}>
                    {formatTimer(secondsLeft)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading || otpCode.length !== 6}
                  className="tactile-cta w-full rounded-xl py-3.5 text-sm font-bold tracking-wide transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading ? "Checking..." : "Verify & Enter"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep("CREDENTIALS");
                    setOtpCode("");
                    resetMessages();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-[#D0ADFF]/75 hover:text-[#FFF7F3] transition cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to {mode === "login" ? "Sign In" : "Registration"}
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
