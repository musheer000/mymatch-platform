import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  Compass,
  HeartHandshake,
  Image as ImageIcon,
  LayoutGrid,
  Lock,
  MessageCircle,
  Palette,
  Send,
  Share2,
  ShieldCheck,
  Shirt,
  Sparkles,
  Video,
  Wand2,
  X,
} from "lucide-react";
import {
  AiMatchInsight,
  ChatMessageItem,
  DailyPlanItem,
  DailyStoryItem,
  DiscoverProfileItem,
  featuresApi,
  LifestylePinItem,
  MatchScoreItem,
  PinType,
  TrustRelationshipItem,
} from "../api/featuresApi";

interface LifestyleWorkspaceProps {
  onBack: () => void;
}

type HubTab = "board" | "discover" | "routine" | "stories" | "matches" | "chat";

type BoardThemeId = "plum" | "burgundy" | "chocolate" | "emerald";

const BOARD_THEMES: {
  id: BoardThemeId;
  name: string;
  swatch: string;
  cardClass: string;
  accentText: string;
}[] = [
  {
    id: "plum",
    name: "Midnight Plum",
    swatch: "from-[#210D35] to-[#D0ADFF]",
    cardClass: "border-[#D0ADFF]/25 bg-gradient-to-br from-[#1C0B2E]/95 to-[#2D1248]/90",
    accentText: "text-[#D0ADFF]",
  },
  {
    id: "burgundy",
    name: "Burgundy Velvet",
    swatch: "from-[#4A1224] to-[#E98BA8]",
    cardClass: "border-[#C45B7B]/30 bg-gradient-to-br from-[#2B0C18]/95 to-[#4A1224]/90",
    accentText: "text-[#F5B8CA]",
  },
  {
    id: "chocolate",
    name: "Chocolate Gold",
    swatch: "from-[#2A1810] to-[#F3D9B1]",
    cardClass: "border-[#F3D9B1]/25 bg-gradient-to-br from-[#21130D]/95 to-[#3A2218]/90",
    accentText: "text-[#F3D9B1]",
  },
  {
    id: "emerald",
    name: "Emerald Sanctuary",
    swatch: "from-[#0D2B22] to-[#6EE7B7]",
    cardClass: "border-[#2E8B6A]/35 bg-gradient-to-br from-[#0A2019]/95 to-[#133D2E]/90",
    accentText: "text-[#8CE9C3]",
  },
];

const BOARD_CATEGORIES = ["Outfit", "Daily Vibe", "Travel", "Food", "Fitness"];

const TRUST_TIERS = [
  { level: 1, label: "Tier 01 (First Glance)" },
  { level: 2, label: "Tier 02 (Daily Rhythm)" },
  { level: 3, label: "Tier 03 (Candid Moments)" },
  { level: 4, label: "Tier 04 (Kindred Circle)" },
];

function parseTags(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

function isMediaUrl(value: string): boolean {
  return /^https?:\/\//i.test(value.trim()) || value.trim().startsWith("/");
}

export default function LifestyleWorkspace({ onBack }: LifestyleWorkspaceProps) {
  const [tab, setTab] = useState<HubTab>("board");
  const [boardTheme, setBoardTheme] = useState<BoardThemeId>("plum");

  // Daily Routine & Outfit
  const [plans, setPlans] = useState<DailyPlanItem[]>([]);
  const [planSummary, setPlanSummary] = useState("");
  const [outfitTags, setOutfitTags] = useState("minimalist, linen, sneakers");
  const [minTrust, setMinTrust] = useState(2);

  // Pinterest-style Lifestyle Board (Images & Videos)
  const [pins, setPins] = useState<LifestylePinItem[]>([]);
  const [boardTrustFilter, setBoardTrustFilter] = useState(4);
  const [pinType, setPinType] = useState<PinType>("IMAGE");
  const [pinCategory, setPinCategory] = useState("Outfit");
  const [pinMediaUrl, setPinMediaUrl] = useState("");
  const [pinCaption, setPinCaption] = useState("");
  const [pinMinTrust, setPinMinTrust] = useState(1);

  // 24h Stories
  const [stories, setStories] = useState<DailyStoryItem[]>([]);
  const [storyMediaKey, setStoryMediaKey] = useState("");
  const [storyMinTrust, setStoryMinTrust] = useState(3);

  // Discovery & Animated Story Viewer
  const [discoverList, setDiscoverList] = useState<DiscoverProfileItem[]>([]);
  const [storyViewer, setStoryViewer] = useState<DiscoverProfileItem | null>(null);
  const [storyChapter, setStoryChapter] = useState(0);

  // Matches, AI Insights & Trust Ladder
  const [matches, setMatches] = useState<MatchScoreItem[]>([]);
  const [trustList, setTrustList] = useState<TrustRelationshipItem[]>([]);
  const [aiInsights, setAiInsights] = useState<Record<string, AiMatchInsight>>({});
  const [targetUserId, setTargetUserId] = useState("");
  const [myFashion, setMyFashion] = useState("minimalist, streetwear, linen");
  const [targetFashion, setTargetFashion] = useState("minimalist, vintage, linen");
  const [myLifestyle, setMyLifestyle] = useState("coffee, running, art, travel");
  const [targetLifestyle, setTargetLifestyle] = useState("coffee, running, books");
  const [myHeight, setMyHeight] = useState(175);
  const [targetHeight, setTargetHeight] = useState(168);

  // Trust Chat
  const [selectedMatchId, setSelectedMatchId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [chatText, setChatText] = useState("");

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedShareId, setCopiedShareId] = useState<string | null>(null);

  const activeTheme = useMemo(
    () => BOARD_THEMES.find((t) => t.id === boardTheme) ?? BOARD_THEMES[0],
    [boardTheme]
  );

  const kindredCount = useMemo(
    () => matches.filter((m) => m.status === "MATCHED").length,
    [matches]
  );

  const clearBanners = () => {
    setStatusMsg(null);
    setErrorMsg(null);
  };

  useEffect(() => {
    featuresApi.getMyPlans().then(setPlans).catch(() => {});
    featuresApi
      .getMyMatches()
      .then((m) => {
        setMatches(m);
        if (m.length > 0) setSelectedMatchId(m[0].id);
      })
      .catch(() => {});
    featuresApi.getMyTrustList().then(setTrustList).catch(() => {});
    featuresApi.getStories(4).then(setStories).catch(() => {});
    featuresApi.discoverProfiles().then(setDiscoverList).catch(() => {});
  }, []);

  useEffect(() => {
    featuresApi.getBoardPins(boardTrustFilter).then(setPins).catch(() => {});
  }, [boardTrustFilter]);

  useEffect(() => {
    if (tab === "chat" && selectedMatchId) {
      featuresApi.getMessages(selectedMatchId).then(setMessages).catch(() => {});
    }
  }, [tab, selectedMatchId]);

  const handleSavePlan = async (e: FormEvent) => {
    e.preventDefault();
    clearBanners();
    try {
      const tags = outfitTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const saved = await featuresApi.saveTodayPlan(planSummary, tags, minTrust);
      setPlans((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
      setPlanSummary("");
      setStatusMsg("Today’s daily routine & outfit pinned.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save daily routine.");
    }
  };

  const handlePinMoment = async (e: FormEvent) => {
    e.preventDefault();
    clearBanners();
    try {
      const created = await featuresApi.createPin({
        pinType,
        boardTheme,
        boardCategory: pinCategory,
        mediaObjectKey: pinMediaUrl.trim(),
        caption: pinCaption.trim() || undefined,
        minTrustLevel: pinMinTrust,
      });
      setPins((prev) => [created, ...prev]);
      setPinMediaUrl("");
      setPinCaption("");
      setStatusMsg(
        `Pinned ${pinType === "VIDEO" ? "video" : "image"} to your ${activeTheme.name} board (Tier 0${pinMinTrust}+).`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not create lifestyle pin.");
    }
  };

  const handleCreateStory = async (e: FormEvent) => {
    e.preventDefault();
    clearBanners();
    try {
      const created = await featuresApi.createStory({
        mediaObjectKey: storyMediaKey.trim(),
        minTrustLevel: storyMinTrust,
      });
      setStories((prev) => [created, ...prev]);
      setStoryMediaKey("");
      setStatusMsg("24-hour story shared.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not share story.");
    }
  };

  const handleComputeMatch = async (e: FormEvent) => {
    e.preventDefault();
    clearBanners();
    try {
      const splitCsv = (s: string) =>
        s
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean);
      const myF = splitCsv(myFashion);
      const targetF = splitCsv(targetFashion);
      const myL = splitCsv(myLifestyle);
      const targetL = splitCsv(targetLifestyle);

      const scored = await featuresApi.computeMatch({
        targetUserId: targetUserId.trim(),
        myFashionStyles: myF,
        targetFashionStyles: targetF,
        myLifestyleTags: myL,
        targetLifestyleTags: targetL,
        myHeightCm: myHeight,
        targetHeightCm: targetHeight,
      });
      setMatches((prev) => [scored, ...prev.filter((m) => m.id !== scored.id)]);
      setSelectedMatchId(scored.id);
      setTargetUserId("");
      setStatusMsg(`Match calculated: ${scored.overallScore}% (${scored.status}).`);

      const sharedF = myF.filter((f) => targetF.some((tf) => tf.toLowerCase() === f.toLowerCase()));
      const sharedL = myL.filter((l) => targetL.some((tl) => tl.toLowerCase() === l.toLowerCase()));
      const insight = await featuresApi.getAiMatchInsight({
        overallScore: scored.overallScore,
        fashionScore: scored.fashionScore,
        lifestyleScore: scored.lifestyleScore,
        sharedStyles: sharedF,
        sharedLifestyle: sharedL,
      });
      setAiInsights((prev) => ({ ...prev, [scored.id]: insight }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not compute match.");
    }
  };

  const handleLoadAiInsight = async (m: MatchScoreItem) => {
    clearBanners();
    try {
      const insight = await featuresApi.getAiMatchInsight({
        overallScore: m.overallScore,
        fashionScore: m.fashionScore,
        lifestyleScore: m.lifestyleScore,
        sharedStyles: myFashion.split(",").map((s) => s.trim()).filter(Boolean),
        sharedLifestyle: myLifestyle.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setAiInsights((prev) => ({ ...prev, [m.id]: insight }));
      setStatusMsg("AI Synergy & Icebreakers generated.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not generate AI insight.");
    }
  };

  const handleTrustChange = async (viewerId: string, trustLevel: number) => {
    clearBanners();
    try {
      const updated = await featuresApi.setTrustLevel(viewerId, trustLevel);
      setTrustList((prev) => [updated, ...prev.filter((t) => t.viewerId !== viewerId)]);
      setStatusMsg(`Updated Trust Tier to Tier 0${trustLevel} for ${viewerId}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update Trust Tier.");
    }
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedMatchId || !chatText.trim()) return;
    clearBanners();
    try {
      const sent = await featuresApi.sendMessage(selectedMatchId, chatText.trim());
      setMessages((prev) => [...prev, sent]);
      setChatText("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not send message.");
    }
  };

  const handleQuickMatch = async (profile: DiscoverProfileItem) => {
    clearBanners();
    try {
      const myF = myFashion.split(",").map((v) => v.trim()).filter(Boolean);
      const myL = myLifestyle.split(",").map((v) => v.trim()).filter(Boolean);
      const theirTags = [profile.story.culture, profile.story.feelingMood, profile.story.jobDesignation]
        .map((v) => v.trim())
        .filter(Boolean);
      const scored = await featuresApi.computeMatch({
        targetUserId: profile.userId,
        myFashionStyles: myF,
        targetFashionStyles: theirTags.length > 0 ? theirTags : ["minimalist"],
        myLifestyleTags: myL,
        targetLifestyleTags: theirTags.length > 0 ? theirTags : ["lifestyle"],
        myHeightCm: myHeight,
        targetHeightCm: profile.story.heightCm || 170,
      });
      setMatches((prev) => [scored, ...prev.filter((m) => m.id !== scored.id)]);
      setSelectedMatchId(scored.id);
      const insight = await featuresApi.getAiMatchInsight({
        overallScore: scored.overallScore,
        fashionScore: scored.fashionScore,
        lifestyleScore: scored.lifestyleScore,
        sharedStyles: myF,
        sharedLifestyle: theirTags,
      });
      setAiInsights((prev) => ({ ...prev, [scored.id]: insight }));
      setTab("matches");
      setStatusMsg(`Matched with ${profile.displayName}: ${scored.overallScore}% + AI Synergy ready.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not compute match.");
    }
  };

  const handleShareText = async (shareId: string, text: string) => {
    clearBanners();
    try {
      if (navigator.share) {
        await navigator.share({ title: "MyMatch Lifestyle", text });
      } else {
        await navigator.clipboard.writeText(text);
      }
      setCopiedShareId(shareId);
      setStatusMsg("Shared cleanly — ready for your circle.");
      setTimeout(() => setCopiedShareId((prev) => (prev === shareId ? null : prev)), 2200);
    } catch {
      setErrorMsg("Share cancelled or clipboard unavailable.");
    }
  };

  return (
    <div className="relative z-10 w-full max-w-[1140px] sanctuary-card rounded-[30px] p-5 sm:p-8 animate-welcome-rise">
      {/* Header + Live Match Counter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#D0ADFF]/15 pb-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "board", label: "Lifestyle Board", icon: LayoutGrid },
              { id: "discover", label: `Discover (${discoverList.length})`, icon: Compass },
              { id: "routine", label: "Daily Routine", icon: Calendar },
              { id: "stories", label: "24h Stories", icon: Clock },
              { id: "matches", label: `Matches (${matches.length})`, icon: Sparkles },
              { id: "chat", label: "Trust Chat", icon: MessageCircle },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                clearBanners();
                setTab(id);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer ${
                tab === id
                  ? "bg-[#31154D] text-[#FFF7F3] border border-[#D0ADFF]/35 shadow-[0_0_20px_rgba(208,173,255,0.18)] scale-[1.02]"
                  : "text-[#D0ADFF]/70 hover:text-[#FFF7F3]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setTab("matches")}
            className="inline-flex items-center gap-2 rounded-full border border-[#F3D9B1]/30 bg-[#2A141E]/85 px-3.5 py-1.5 text-xs font-mono text-[#F3D9B1] transition hover:scale-105 cursor-pointer"
          >
            <HeartHandshake className="h-3.5 w-3.5 animate-pulse text-[#F5B8CA]" />
            <span>
              {matches.length} {matches.length === 1 ? "Match" : "Matches"} • {kindredCount} Kindred
            </span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="text-xs font-mono text-[#D0ADFF]/80 hover:text-[#FFF7F3] cursor-pointer"
          >
            ← Welcome Card
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="mb-4 rounded-xl border border-[#2E8B6A]/45 bg-[#113D2E]/50 px-3.5 py-2 text-xs text-[#FFF7F3] animate-welcome-rise">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="mb-4 rounded-xl border border-[#8E2A49]/60 bg-[#4A1224]/60 px-3.5 py-2 text-xs text-[#FFD8E4] animate-welcome-rise">
          {errorMsg}
        </div>
      )}

      {/* PINTEREST-STYLE LIFESTYLE MASONRY BOARD */}
      {tab === "board" && (
        <div className="space-y-6 animate-welcome-rise">
          <div className="recessed-well rounded-2xl border border-[#D0ADFF]/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Palette className={`h-5 w-5 ${activeTheme.accentText}`} />
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-[#D0ADFF]/75">
                  Active Board Theme
                </p>
                <p className="text-sm font-semibold text-[#FFF7F3]">{activeTheme.name}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {BOARD_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setBoardTheme(theme.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition cursor-pointer ${
                    boardTheme === theme.id
                      ? "border-[#FFF7F3]/50 bg-[#31154D] text-[#FFF7F3] scale-105"
                      : "border-[#D0ADFF]/15 text-[#FFF7F3]/65 hover:text-[#FFF7F3]"
                  }`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${theme.swatch}`} />
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handlePinMoment}
              className={`lg:col-span-4 rounded-2xl border p-5 space-y-4 h-fit transition-all duration-300 ${activeTheme.cardClass}`}
            >
              <h3 className="font-display text-lg font-bold text-[#FFF7F3]">
                Pin Lifestyle Image or Video
              </h3>
              <p className="text-xs text-[#FFF7F3]/70">
                Pin your own outfits, spaces, travels, and videos — Pinterest-style, gated by your Trust Ladder.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPinType("IMAGE")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold border transition cursor-pointer ${
                    pinType === "IMAGE"
                      ? "bg-[#31154D] border-[#D0ADFF]/45 text-[#FFF7F3]"
                      : "border-[#D0ADFF]/15 text-[#D0ADFF]/65"
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Image Pin
                </button>
                <button
                  type="button"
                  onClick={() => setPinType("VIDEO")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold border transition cursor-pointer ${
                    pinType === "VIDEO"
                      ? "bg-[#31154D] border-[#D0ADFF]/45 text-[#FFF7F3]"
                      : "border-[#D0ADFF]/15 text-[#D0ADFF]/65"
                  }`}
                >
                  <Video className="h-3.5 w-3.5" />
                  Video Pin
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {BOARD_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPinCategory(cat)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition cursor-pointer ${
                      pinCategory === cat
                        ? "border-[#FFF7F3]/50 bg-[#31154D] text-[#FFF7F3]"
                        : "border-[#D0ADFF]/15 text-[#FFF7F3]/65"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <input
                type="text"
                required
                maxLength={255}
                value={pinMediaUrl}
                onChange={(e) => setPinMediaUrl(e.target.value)}
                placeholder={
                  pinType === "VIDEO"
                    ? "Paste video URL (.mp4) or media key"
                    : "Paste image URL or media key"
                }
                className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
              />

              <textarea
                rows={3}
                maxLength={1000}
                value={pinCaption}
                onChange={(e) => setPinCaption(e.target.value)}
                placeholder="Describe this vibe, outfit, or lifestyle moment..."
                className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
              />

              <div className="flex items-center justify-between text-xs">
                <span className="text-[#D0ADFF]/80 font-mono">Trust Gate:</span>
                <select
                  value={pinMinTrust}
                  onChange={(e) => setPinMinTrust(Number(e.target.value))}
                  className="rounded-lg border border-[#D0ADFF]/20 bg-[#160928] px-3 py-1.5 text-[#FFF7F3]"
                >
                  {TRUST_TIERS.map((t) => (
                    <option key={t.level} value={t.level}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="tactile-cta w-full rounded-xl py-3 text-sm font-bold cursor-pointer">
                Pin to My Board
              </button>
            </form>

            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[#FFF7F3]">
                  Your Pinterest-Style Lifestyle Board
                </h3>
                <select
                  value={boardTrustFilter}
                  onChange={(e) => setBoardTrustFilter(Number(e.target.value))}
                  className="rounded-lg border border-[#D0ADFF]/20 bg-[#160928] px-2.5 py-1 text-xs text-[#FFF7F3]"
                >
                  {TRUST_TIERS.map((t) => (
                    <option key={t.level} value={t.level}>
                      Up to {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {pins.length === 0 ? (
                <div className={`rounded-2xl border p-8 text-center ${activeTheme.cardClass}`}>
                  <p className="text-sm text-[#FFF7F3]/75">
                    Your board is ready. Pin your first lifestyle image or video on the left!
                  </p>
                </div>
              ) : (
                <div className="columns-1 sm:columns-2 gap-4 space-y-4">
                  {pins.map((item) => {
                    const hasUrl = isMediaUrl(item.mediaObjectKey);
                    const isVideo = item.pinType === "VIDEO";
                    return (
                      <div
                        key={item.id}
                        className={`break-inside-avoid rounded-2xl border overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(208,173,255,0.16)] ${activeTheme.cardClass}`}
                      >
                        {hasUrl && isVideo && (
                          <video
                            src={item.mediaObjectKey}
                            controls
                            className="w-full max-h-64 object-cover bg-black/40"
                          />
                        )}
                        {hasUrl && !isVideo && (
                          <img
                            src={item.mediaObjectKey}
                            alt={item.caption || "Lifestyle pin"}
                            loading="lazy"
                            className="w-full max-h-72 object-cover"
                          />
                        )}
                        <div className="p-4 space-y-2.5">
                          <div className="flex items-center justify-between font-mono text-[10px]">
                            <span className={activeTheme.accentText}>
                              {item.boardCategory || "Lifestyle"} • {isVideo ? "VIDEO PIN" : "IMAGE PIN"}
                            </span>
                            <span className="text-[#FFF7F3]/70">Tier 0{item.minTrustLevel}+</span>
                          </div>
                          {!hasUrl && (
                            <p className="text-xs font-mono text-[#F3D9B1] break-all">
                              {item.mediaObjectKey}
                            </p>
                          )}
                          {item.caption && (
                            <p className="text-sm text-[#FFF7F3]/95 leading-relaxed">{item.caption}</p>
                          )}
                          <div className="flex justify-end pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleShareText(
                                  item.id,
                                  `MyMatch Lifestyle Pin (${item.boardCategory}): ${item.caption || item.mediaObjectKey}`
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0ADFF]/20 bg-[#160928]/70 px-2.5 py-1 text-[11px] text-[#FFF7F3]/85 hover:border-[#D0ADFF]/50 cursor-pointer"
                            >
                              {copiedShareId === item.id ? (
                                <>
                                  <Check className="h-3 w-3 text-[#6EE7B7]" />
                                  Shared
                                </>
                              ) : (
                                <>
                                  <Share2 className="h-3 w-3" />
                                  Share Pin
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DAILY ROUTINE & OUTFIT */}
      {tab === "routine" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-welcome-rise">
          <form onSubmit={handleSavePlan} className="lg:col-span-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#FFF7F3]">
              Today’s Daily Routine &amp; Outfit
            </h3>
            <textarea
              rows={3}
              required
              maxLength={500}
              value={planSummary}
              onChange={(e) => setPlanSummary(e.target.value)}
              placeholder="Morning coffee, studio work, evening run..."
              className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-4 py-3 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <Shirt className="h-4 w-4 text-[#D0ADFF]" />
              <input
                type="text"
                value={outfitTags}
                onChange={(e) => setOutfitTags(e.target.value)}
                placeholder="Outfit tags (comma-separated)"
                className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#D0ADFF]/80 font-mono">Visible from Trust Tier:</span>
              <select
                value={minTrust}
                onChange={(e) => setMinTrust(Number(e.target.value))}
                className="rounded-lg border border-[#D0ADFF]/20 bg-[#160928] px-3 py-1.5 text-[#FFF7F3]"
              >
                {TRUST_TIERS.map((t) => (
                  <option key={t.level} value={t.level}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="tactile-cta w-full rounded-xl py-3 text-sm font-bold cursor-pointer">
              Save Daily Routine
            </button>
          </form>

          <div className="lg:col-span-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#FFF7F3]">Routine Timeline</h3>
            {plans.length === 0 ? (
              <p className="text-xs text-[#FFF7F3]/60">No daily routines logged yet—share today’s vibe.</p>
            ) : (
              plans.map((p) => (
                <div key={p.id} className={`rounded-2xl border p-4 space-y-2 ${activeTheme.cardClass}`}>
                  <div className="flex items-center justify-between font-mono text-[10px] text-[#D0ADFF]">
                    <span>{p.planDate}</span>
                    <span>Tier 0{p.minTrustLevel}+</span>
                  </div>
                  <p className="text-sm text-[#FFF7F3]">{p.planSummary}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {parseTags(p.outfitTags).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#D0ADFF]/20 bg-[#210D35] px-2.5 py-0.5 text-[10px] text-[#D0ADFF]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 24H STORIES */}
      {tab === "stories" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-welcome-rise">
          <form onSubmit={handleCreateStory} className="lg:col-span-5 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#FFF7F3]">24-Hour Ephemeral Story</h3>
            <p className="text-xs text-[#FFF7F3]/70">
              Stories expire automatically after 24 hours and respect your Trust Ladder tier.
            </p>
            <input
              type="text"
              required
              maxLength={255}
              value={storyMediaKey}
              onChange={(e) => setStoryMediaKey(e.target.value)}
              placeholder="Story media URL or object key"
              className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
            />
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#D0ADFF]/80 font-mono">Visible from Tier:</span>
              <select
                value={storyMinTrust}
                onChange={(e) => setStoryMinTrust(Number(e.target.value))}
                className="rounded-lg border border-[#D0ADFF]/20 bg-[#160928] px-3 py-1.5 text-[#FFF7F3]"
              >
                {TRUST_TIERS.map((t) => (
                  <option key={t.level} value={t.level}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="tactile-cta w-full rounded-xl py-3 text-sm font-bold cursor-pointer">
              Share 24h Story
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#FFF7F3]">Active Stories</h3>
            {stories.length === 0 ? (
              <p className="text-xs text-[#FFF7F3]/60">No active 24h stories right now.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {stories.map((s) => (
                  <div key={s.id} className="chocolate-burgundy-card rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#F3D9B1]">
                      <span>Tier 0{s.minTrustLevel}+</span>
                      <span>
                        Expires{" "}
                        {new Date(s.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-[#FFF7F3] truncate">{s.mediaObjectKey}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MATCHES, AI INSIGHTS & TRUST LADDER */}
      {tab === "matches" && (
        <div className="space-y-6 animate-welcome-rise">
          <div className="chocolate-burgundy-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#F3D9B1]">
                Your Match Overview
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#FFF7F3]">
                {matches.length} Total {matches.length === 1 ? "Match" : "Matches"} • {kindredCount} Kindred
              </h3>
            </div>
            <button
              type="button"
              onClick={() =>
                handleShareText(
                  "match-summary",
                  `MyMatch Compatibility Summary: ${matches.length} matches found (${kindredCount} Kindred) on my ${activeTheme.name} board!`
                )
              }
              className="inline-flex items-center gap-2 rounded-xl border border-[#F3D9B1]/35 bg-[#210D35]/90 px-4 py-2 text-xs font-semibold text-[#FFF7F3] hover:scale-105 transition cursor-pointer"
            >
              {copiedShareId === "match-summary" ? (
                <>
                  <Check className="h-4 w-4 text-[#6EE7B7]" />
                  Summary Copied
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4 text-[#F3D9B1]" />
                  Share Match Count
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleComputeMatch} className="lg:col-span-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#FFF7F3]">
                AI + Compatibility Match Engine
              </h3>
              <p className="text-xs text-[#FFF7F3]/70">
                Scores fashion, body-fit &amp; lifestyle compatibility and generates AI Synergy &amp; Icebreakers.
              </p>
              <input
                type="text"
                required
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                placeholder="Target User ID / Email"
                className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2 text-sm text-[#FFF7F3]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={myFashion}
                  onChange={(e) => setMyFashion(e.target.value)}
                  placeholder="Your styles"
                  className="recessed-well rounded-xl border border-[#D0ADFF]/20 px-3 py-2 text-xs text-[#FFF7F3]"
                />
                <input
                  type="text"
                  required
                  value={targetFashion}
                  onChange={(e) => setTargetFashion(e.target.value)}
                  placeholder="Their styles"
                  className="recessed-well rounded-xl border border-[#D0ADFF]/20 px-3 py-2 text-xs text-[#FFF7F3]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={myLifestyle}
                  onChange={(e) => setMyLifestyle(e.target.value)}
                  placeholder="Your lifestyle"
                  className="recessed-well rounded-xl border border-[#D0ADFF]/20 px-3 py-2 text-xs text-[#FFF7F3]"
                />
                <input
                  type="text"
                  required
                  value={targetLifestyle}
                  onChange={(e) => setTargetLifestyle(e.target.value)}
                  placeholder="Their lifestyle"
                  className="recessed-well rounded-xl border border-[#D0ADFF]/20 px-3 py-2 text-xs text-[#FFF7F3]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="space-y-1 text-[#D0ADFF]/80">
                  <span>Your Height (cm)</span>
                  <input
                    type="number"
                    min={100}
                    max={250}
                    value={myHeight}
                    onChange={(e) => setMyHeight(Number(e.target.value))}
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3 py-2 text-xs text-[#FFF7F3]"
                  />
                </label>
                <label className="space-y-1 text-[#D0ADFF]/80">
                  <span>Their Height (cm)</span>
                  <input
                    type="number"
                    min={100}
                    max={250}
                    value={targetHeight}
                    onChange={(e) => setTargetHeight(Number(e.target.value))}
                    className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3 py-2 text-xs text-[#FFF7F3]"
                  />
                </label>
              </div>
              <button type="submit" className="tactile-cta w-full rounded-xl py-2.5 text-sm font-bold cursor-pointer">
                Compute Match + AI Insights
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-display text-lg font-bold text-[#FFF7F3]">Your Matches &amp; AI Insights</h3>
              {matches.length === 0 ? (
                <p className="text-sm text-[#FFF7F3]/70">
                  No matches scored yet. Compute a compatibility score on the left to unlock AI insights.
                </p>
              ) : (
                <div className="space-y-4">
                  {matches.map((m) => {
                    const insight = aiInsights[m.id];
                    return (
                      <div
                        key={m.id}
                        className="chocolate-burgundy-card rounded-2xl p-4 space-y-3 transition hover:-translate-y-0.5"
                      >
                        <div className="flex items-center justify-between font-mono text-xs text-[#F3D9B1]">
                          <span>{m.status}</span>
                          <span>{m.overallScore}% Match</span>
                        </div>
                        <p className="text-xs text-[#FFF7F3]/80">
                          Fashion: {m.fashionScore}% • Lifestyle: {m.lifestyleScore}%
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedMatchId(m.id);
                                setTab("chat");
                              }}
                              className="rounded-lg border border-[#D0ADFF]/30 bg-[#210D35] px-3 py-1.5 text-xs font-semibold text-[#FFF7F3] hover:border-[#D0ADFF] cursor-pointer"
                            >
                              Trust Chat
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLoadAiInsight(m)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0ADFF]/35 bg-[#31154D] px-3 py-1.5 text-xs font-semibold text-[#FFF7F3] hover:bg-[#3F1C63] cursor-pointer"
                            >
                              <Wand2 className="h-3.5 w-3.5 text-[#D0ADFF]" />
                              AI Insights
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleTrustChange(m.userBId, 4)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#2E8B6A]/50 bg-[#113D2E]/50 px-2.5 py-1.5 text-[11px] text-[#FFF7F3] cursor-pointer"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Tier 04
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleShareText(
                                  m.id,
                                  `We scored ${m.overallScore}% on MyMatch (Fashion ${m.fashionScore}%, Lifestyle ${m.lifestyleScore}%)!`
                                )
                              }
                              className="rounded-lg border border-[#D0ADFF]/20 bg-[#160928]/80 p-1.5 text-[#FFF7F3]/80 hover:text-[#FFF7F3] cursor-pointer"
                              title="Share Match Card"
                            >
                              {copiedShareId === m.id ? (
                                <Check className="h-3.5 w-3.5 text-[#6EE7B7]" />
                              ) : (
                                <Share2 className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        {insight && (
                          <div className="recessed-well rounded-xl border border-[#D0ADFF]/20 p-3.5 space-y-2 animate-welcome-rise">
                            <div className="flex items-center justify-between text-[10px] font-mono text-[#D0ADFF]">
                              <span>AI SYNERGY INSIGHT</span>
                              <span>{insight.provider}</span>
                            </div>
                            <p className="text-xs text-[#FFF7F3]/90 leading-relaxed">
                              {insight.synergySummary}
                            </p>
                            <p className="text-xs text-[#F3D9B1]/90 italic">{insight.outfitVibe}</p>
                            <div className="space-y-1.5 pt-1">
                              <p className="text-[10px] font-mono uppercase text-[#D0ADFF]/80">
                                Click an AI Icebreaker to open in Trust Chat:
                              </p>
                              {insight.icebreakers.map((ice) => (
                                <button
                                  key={ice}
                                  type="button"
                                  onClick={() => {
                                    setSelectedMatchId(m.id);
                                    setChatText(ice);
                                    setTab("chat");
                                  }}
                                  className="block w-full text-left rounded-lg border border-[#D0ADFF]/15 bg-[#160928]/80 px-2.5 py-1.5 text-xs text-[#FFF7F3]/85 hover:border-[#D0ADFF]/50 cursor-pointer"
                                >
                                  “{ice}”
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {trustList.length > 0 && (
                <div className="recessed-well rounded-2xl border border-[#D0ADFF]/15 p-4 space-y-2">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[#D0ADFF]">
                    Active Trust Ladder Grants
                  </h4>
                  <div className="space-y-2">
                    {trustList.map((t) => (
                      <div key={t.id} className="flex items-center justify-between text-xs text-[#FFF7F3]">
                        <span className="font-mono truncate max-w-[200px]">{t.viewerId}</span>
                        <select
                          value={t.trustLevel}
                          onChange={(e) => handleTrustChange(t.viewerId, Number(e.target.value))}
                          className="rounded-lg border border-[#D0ADFF]/20 bg-[#160928] px-2 py-1 text-xs text-[#FFF7F3]"
                        >
                          {TRUST_TIERS.map((tier) => (
                            <option key={tier.level} value={tier.level}>
                              {tier.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TRUST CHAT */}
      {tab === "chat" && (
        <div className="space-y-4 animate-welcome-rise">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[#FFF7F3]">Trust-Gated Conversations</h3>
            {matches.length > 0 && (
              <select
                value={selectedMatchId}
                onChange={(e) => setSelectedMatchId(e.target.value)}
                className="rounded-lg border border-[#D0ADFF]/20 bg-[#160928] px-3 py-1.5 text-xs text-[#FFF7F3]"
              >
                {matches.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.overallScore}% Match ({m.status})
                  </option>
                ))}
              </select>
            )}
          </div>
          {!selectedMatchId ? (
            <p className="text-sm text-[#FFF7F3]/70">
              Chat unlocks once you have a match and reach Tier 04 (Kindred Circle).
            </p>
          ) : (
            <>
              <div className="recessed-well rounded-2xl p-4 h-60 overflow-y-auto space-y-2.5">
                {messages.length === 0 ? (
                  <p className="text-xs text-[#FFF7F3]/50">No messages yet. Say hello warmly.</p>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} className="rounded-xl bg-[#210D35] px-3.5 py-2 text-sm text-[#FFF7F3]">
                      {msg.body}
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder="Write a warm message..."
                  className="recessed-well flex-1 rounded-xl border border-[#D0ADFF]/20 px-4 py-2.5 text-sm text-[#FFF7F3] focus:outline-none"
                />
                <button type="submit" className="tactile-cta rounded-xl px-4 py-2.5 cursor-pointer">
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* DISCOVER MATCH CARDS */}
      {tab === "discover" && (
        <div className="space-y-5 animate-welcome-rise">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#FFF7F3]">
                Discover Kindred Match Cards
              </h3>
              <p className="text-xs text-[#FFF7F3]/70">
                Privacy-filtered member cards. Sensitive fields stay locked until they grant you a higher Trust Tier.
              </p>
            </div>
            <span className="rounded-full border border-[#D0ADFF]/25 bg-[#210D35] px-3 py-1 text-xs font-mono text-[#D0ADFF]">
              {discoverList.length} Profiles Live
            </span>
          </div>

          {discoverList.length === 0 ? (
            <div className={`rounded-2xl border p-8 text-center ${activeTheme.cardClass}`}>
              <p className="text-sm text-[#FFF7F3]/75">
                No other published Match Cards yet. Publish your own story card or invite a friend to join!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {discoverList.map((profile) => (
                <div
                  key={profile.userId}
                  className={`rounded-2xl border overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(208,173,255,0.18)] ${activeTheme.cardClass}`}
                >
                  {profile.standingPhoto && (
                    <div className="relative h-56 overflow-hidden bg-black/30">
                      <img
                        src={profile.standingPhoto}
                        alt={profile.displayName}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 right-3 rounded-full bg-[#160928]/85 border border-[#D0ADFF]/30 px-2.5 py-1 text-[10px] font-mono text-[#F3D9B1]">
                        {profile.countryCode} • {profile.age}y
                      </span>
                    </div>
                  )}
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h4 className="font-display text-base font-bold text-[#FFF7F3]">
                          {profile.displayName}
                        </h4>
                        <p className="text-[11px] font-mono text-[#D0ADFF]/80">
                          {profile.uniqueMemberId}
                        </p>
                      </div>
                      <span className="rounded-full border border-[#F3D9B1]/25 bg-[#2A141E]/80 px-2.5 py-0.5 text-[10px] text-[#F3D9B1]">
                        {profile.story.feelingMood}
                      </span>
                    </div>

                    <p className="text-xs text-[#FFF7F3]/80 line-clamp-2">
                      {profile.story.aboutSelf}
                    </p>

                    <div className="flex flex-wrap gap-1.5 text-[10px]">
                      <span className="rounded-full border border-[#D0ADFF]/20 bg-[#160928]/80 px-2 py-0.5 text-[#D0ADFF]">
                        {profile.story.jobDesignation}
                      </span>
                      <span className="rounded-full border border-[#D0ADFF]/20 bg-[#160928]/80 px-2 py-0.5 text-[#F3D9B1]">
                        {profile.story.culture}
                      </span>
                      <span className="rounded-full border border-[#D0ADFF]/20 bg-[#160928]/80 px-2 py-0.5 text-[#FFF7F3]/75">
                        {profile.story.heightCm} cm
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setStoryViewer(profile);
                          setStoryChapter(0);
                        }}
                        className="rounded-xl border border-[#D0ADFF]/30 bg-[#210D35] py-2 text-xs font-semibold text-[#FFF7F3] hover:border-[#D0ADFF] cursor-pointer"
                      >
                        Animated Story
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickMatch(profile)}
                        className="tactile-cta rounded-xl py-2 text-xs font-bold cursor-pointer"
                      >
                        AI Match
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* INTERACTIVE ANIMATED STORY VIEWER MODAL */}
      {storyViewer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-welcome-rise">
          <div className="chocolate-burgundy-card w-full max-w-lg rounded-[28px] p-6 space-y-5 relative">
            <button
              type="button"
              onClick={() => setStoryViewer(null)}
              className="absolute top-4 right-4 rounded-full border border-[#D0ADFF]/25 bg-[#160928]/80 p-1.5 text-[#FFF7F3]/80 hover:text-[#FFF7F3] cursor-pointer"
              aria-label="Close story viewer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3">
              {storyViewer.standingPhoto && (
                <img
                  src={storyViewer.standingPhoto}
                  alt={storyViewer.displayName}
                  className="h-14 w-14 rounded-2xl object-cover border border-[#F3D9B1]/40"
                />
              )}
              <div>
                <h4 className="font-display text-lg font-bold text-[#FFF7F3]">
                  {storyViewer.displayName} ({storyViewer.story.nickName})
                </h4>
                <p className="text-xs font-mono text-[#F3D9B1]">
                  {storyViewer.uniqueMemberId} • {storyViewer.countryCode} • {storyViewer.age}y
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {["Chapter 1: Identity", "Chapter 2: Life & Culture", "Chapter 3: Present Mood"].map(
                (label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setStoryChapter(idx)}
                    className={`rounded-xl py-1.5 px-2 text-[11px] font-semibold border transition cursor-pointer ${
                      storyChapter === idx
                        ? "border-[#F3D9B1]/60 bg-[#31154D] text-[#FFF7F3]"
                        : "border-[#D0ADFF]/15 text-[#FFF7F3]/60"
                    }`}
                  >
                    {label}
                  </button>
                )
              )}
            </div>

            <div className="recessed-well rounded-2xl border border-[#D0ADFF]/20 p-4 min-h-[160px] space-y-2 animate-welcome-rise">
              {storyChapter === 0 && (
                <>
                  <p className="text-xs font-mono text-[#D0ADFF]">ABOUT ME</p>
                  <p className="text-sm text-[#FFF7F3]/95 leading-relaxed">
                    {storyViewer.story.aboutSelf}
                  </p>
                  <p className="text-xs text-[#F3D9B1]/85">
                    Height: {storyViewer.story.heightCm} cm • Weight: {storyViewer.story.weightKg} kg
                  </p>
                </>
              )}
              {storyChapter === 1 && (
                <>
                  <p className="text-xs font-mono text-[#D0ADFF]">CAREER, COLLEGE &amp; CULTURE</p>
                  <p className="text-sm text-[#FFF7F3]">
                    <strong>Role:</strong> {storyViewer.story.jobDesignation}
                  </p>
                  <p className="text-sm text-[#FFF7F3]">
                    <strong>College Life:</strong> {storyViewer.story.collegeLife}
                  </p>
                  <p className="text-sm text-[#FFF7F3]">
                    <strong>Culture:</strong> {storyViewer.story.culture}
                  </p>
                </>
              )}
              {storyChapter === 2 && (
                <>
                  <p className="text-xs font-mono text-[#D0ADFF]">
                    PRESENT STORY • {storyViewer.story.feelingMood}
                  </p>
                  <p className="text-sm text-[#FFF7F3]/95 leading-relaxed">
                    {storyViewer.story.presentStory}
                  </p>
                  <p className="text-xs italic text-[#F3D9B1]">
                    “{storyViewer.story.feelingNote}”
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-[11px] text-[#D0ADFF]/80 pt-1">
                    <Lock className="h-3.5 w-3.5" />
                    Address, phone &amp; personal counts remain locked until Trust Tier unlock.
                  </p>
                </>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStoryChapter((c) => (c + 1) % 3)}
                className="rounded-xl border border-[#D0ADFF]/30 bg-[#210D35] px-4 py-2 text-xs font-semibold text-[#FFF7F3] cursor-pointer"
              >
                Next Chapter →
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = storyViewer;
                  setStoryViewer(null);
                  handleQuickMatch(target);
                }}
                className="tactile-cta rounded-xl px-5 py-2 text-xs font-bold cursor-pointer"
              >
                Compute AI Match &amp; Insights
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
