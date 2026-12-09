import { FormEvent, useEffect, useState } from "react";
import {
  Calendar,
  Clock,
  Film,
  MessageCircle,
  Send,
  ShieldCheck,
  Shirt,
  Sparkles,
} from "lucide-react";
import {
  ChatMessageItem,
  DailyPlanItem,
  DailyStoryItem,
  featuresApi,
  MatchScoreItem,
  MediaType,
  PostReelItem,
  TrustRelationshipItem,
} from "../api/featuresApi";

interface LifestyleWorkspaceProps {
  onBack: () => void;
}

type HubTab = "plan" | "feed" | "stories" | "matches" | "chat";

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

export default function LifestyleWorkspace({ onBack }: LifestyleWorkspaceProps) {
  const [tab, setTab] = useState<HubTab>("plan");
  const [plans, setPlans] = useState<DailyPlanItem[]>([]);
  const [planSummary, setPlanSummary] = useState("");
  const [outfitTags, setOutfitTags] = useState("minimalist, linen, sneakers");
  const [minTrust, setMinTrust] = useState(2);

  // Posts & Reels
  const [feed, setFeed] = useState<PostReelItem[]>([]);
  const [feedTrustFilter, setFeedTrustFilter] = useState(4);
  const [mediaType, setMediaType] = useState<MediaType>("POST");
  const [mediaKey, setMediaKey] = useState("");
  const [caption, setCaption] = useState("");
  const [postMinTrust, setPostMinTrust] = useState(1);

  // 24h Stories
  const [stories, setStories] = useState<DailyStoryItem[]>([]);
  const [storyMediaKey, setStoryMediaKey] = useState("");
  const [storyMinTrust, setStoryMinTrust] = useState(3);

  // Matches & Trust Ladder
  const [matches, setMatches] = useState<MatchScoreItem[]>([]);
  const [trustList, setTrustList] = useState<TrustRelationshipItem[]>([]);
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
  }, []);

  useEffect(() => {
    featuresApi.getFeed(feedTrustFilter).then(setFeed).catch(() => {});
  }, [feedTrustFilter]);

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
      setStatusMsg("Today’s plan & outfit saved.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save daily plan.");
    }
  };

  const handleCreatePost = async (e: FormEvent) => {
    e.preventDefault();
    clearBanners();
    try {
      const created = await featuresApi.createPostOrReel({
        mediaType,
        mediaObjectKey: mediaKey.trim(),
        caption: caption.trim() || undefined,
        minTrustLevel: postMinTrust,
      });
      setFeed((prev) => [created, ...prev]);
      setMediaKey("");
      setCaption("");
      setStatusMsg(`${mediaType === "REEL" ? "Reel" : "Post"} published to Tier 0${postMinTrust}+.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not publish post.");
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
      const scored = await featuresApi.computeMatch({
        targetUserId: targetUserId.trim(),
        myFashionStyles: splitCsv(myFashion),
        targetFashionStyles: splitCsv(targetFashion),
        myLifestyleTags: splitCsv(myLifestyle),
        targetLifestyleTags: splitCsv(targetLifestyle),
        myHeightCm: myHeight,
        targetHeightCm: targetHeight,
      });
      setMatches((prev) => [scored, ...prev.filter((m) => m.id !== scored.id)]);
      setSelectedMatchId(scored.id);
      setTargetUserId("");
      setStatusMsg(`Deterministic compatibility computed: ${scored.overallScore}% (${scored.status}).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not compute match.");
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

  return (
    <div className="relative z-10 w-full max-w-[1080px] sanctuary-card rounded-[30px] p-5 sm:p-8 animate-welcome-rise">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D0ADFF]/15 pb-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "plan", label: "Daily Plan & Outfit", icon: Calendar },
              { id: "feed", label: "Posts & Reels", icon: Film },
              { id: "stories", label: "24h Stories", icon: Clock },
              { id: "matches", label: "Matches & Trust", icon: Sparkles },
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
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                tab === id
                  ? "bg-[#31154D] text-[#FFF7F3] border border-[#D0ADFF]/30"
                  : "text-[#D0ADFF]/70 hover:text-[#FFF7F3]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onBack}
          className="text-xs font-mono text-[#D0ADFF]/80 hover:text-[#FFF7F3] cursor-pointer"
        >
          ← Back to Welcome Card
        </button>
      </div>

      {statusMsg && (
        <div className="mb-4 rounded-xl border border-[#2E8B6A]/45 bg-[#113D2E]/50 px-3.5 py-2 text-xs text-[#FFF7F3]">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="mb-4 rounded-xl border border-[#8E2A49]/60 bg-[#4A1224]/60 px-3.5 py-2 text-xs text-[#FFD8E4]">
          {errorMsg}
        </div>
      )}

      {tab === "plan" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSavePlan} className="lg:col-span-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#FFF7F3]">Today’s Rhythm &amp; Outfit</h3>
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
              Save Today’s Log
            </button>
          </form>

          <div className="lg:col-span-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#FFF7F3]">Recent Logs</h3>
            {plans.length === 0 ? (
              <p className="text-xs text-[#FFF7F3]/60">No daily logs yet—share today’s vibe.</p>
            ) : (
              plans.map((p) => (
                <div key={p.id} className="recessed-well rounded-2xl border border-[#D0ADFF]/15 p-4 space-y-2">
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

      {tab === "feed" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreatePost} className="lg:col-span-5 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#FFF7F3]">Share Post or Reel</h3>
            <div className="grid grid-cols-2 gap-2">
              {(["POST", "REEL"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMediaType(type)}
                  className={`rounded-xl py-2 text-xs font-bold border transition cursor-pointer ${
                    mediaType === type
                      ? "bg-[#31154D] border-[#D0ADFF]/45 text-[#FFF7F3]"
                      : "border-[#D0ADFF]/15 text-[#D0ADFF]/65"
                  }`}
                >
                  {type === "POST" ? "Lifestyle Post" : "Short Reel"}
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              maxLength={255}
              value={mediaKey}
              onChange={(e) => setMediaKey(e.target.value)}
              placeholder="Media object key or image/video URL"
              className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
            />
            <textarea
              rows={3}
              maxLength={1000}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write the story behind this fit or moment..."
              className="recessed-well w-full rounded-xl border border-[#D0ADFF]/20 px-3.5 py-2.5 text-sm text-[#FFF7F3] focus:border-[#D0ADFF] focus:outline-none"
            />
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#D0ADFF]/80 font-mono">Trust Gate:</span>
              <select
                value={postMinTrust}
                onChange={(e) => setPostMinTrust(Number(e.target.value))}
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
              Publish {mediaType === "REEL" ? "Reel" : "Post"}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#FFF7F3]">Lifestyle Feed</h3>
              <select
                value={feedTrustFilter}
                onChange={(e) => setFeedTrustFilter(Number(e.target.value))}
                className="rounded-lg border border-[#D0ADFF]/20 bg-[#160928] px-2.5 py-1 text-xs text-[#FFF7F3]"
              >
                {TRUST_TIERS.map((t) => (
                  <option key={t.level} value={t.level}>
                    Up to {t.label}
                  </option>
                ))}
              </select>
            </div>
            {feed.length === 0 ? (
              <p className="text-xs text-[#FFF7F3]/60">No posts or reels at this trust tier yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {feed.map((item) => (
                  <div key={item.id} className="recessed-well rounded-2xl border border-[#D0ADFF]/15 p-4 space-y-2">
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#D0ADFF]">
                      <span>{item.mediaType}</span>
                      <span>Tier 0{item.minTrustLevel}+</span>
                    </div>
                    <p className="text-xs font-mono text-[#F3D9B1] truncate">{item.mediaObjectKey}</p>
                    {item.caption && <p className="text-sm text-[#FFF7F3]/90">{item.caption}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "stories" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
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
              placeholder="Story media key or URL"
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
                      <span>Expires {new Date(s.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                    <p className="text-xs font-mono text-[#FFF7F3] truncate">{s.mediaObjectKey}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "matches" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleComputeMatch} className="lg:col-span-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#FFF7F3]">Compatibility Engine (No AI)</h3>
            <p className="text-xs text-[#FFF7F3]/70">
              Deterministic Jaccard + height-fit harmony scoring across fashion, body-fit &amp; lifestyle.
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
              Compute Match Score
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#FFF7F3]">Your Matches &amp; Trust Ladder</h3>
            {matches.length === 0 ? (
              <p className="text-sm text-[#FFF7F3]/70">
                No matches scored yet. Compute a compatibility score on the left to start.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {matches.map((m) => (
                  <div key={m.id} className="chocolate-burgundy-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between font-mono text-xs text-[#F3D9B1]">
                      <span>{m.status}</span>
                      <span>{m.overallScore}% Match</span>
                    </div>
                    <p className="text-xs text-[#FFF7F3]/80">
                      Fashion: {m.fashionScore}% • Lifestyle: {m.lifestyleScore}%
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedMatchId(m.id);
                          setTab("chat");
                        }}
                        className="rounded-lg border border-[#D0ADFF]/30 bg-[#210D35] px-3 py-1.5 text-xs font-semibold text-[#FFF7F3] hover:border-[#D0ADFF] cursor-pointer"
                      >
                        Open Trust Chat
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTrustChange(m.userBId, 4)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#2E8B6A]/50 bg-[#113D2E]/50 px-2.5 py-1.5 text-[11px] text-[#FFF7F3] cursor-pointer"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Tier 04
                      </button>
                    </div>
                  </div>
                ))}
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
      )}

      {tab === "chat" && (
        <div className="space-y-4">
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
    </div>
  );
}
