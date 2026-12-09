import { FormEvent, useEffect, useState } from "react";
import { Calendar, MessageCircle, Send, Shirt, Sparkles } from "lucide-react";
import { ChatMessageItem, DailyPlanItem, featuresApi, MatchScoreItem } from "../api/featuresApi";

interface LifestyleWorkspaceProps {
  onBack: () => void;
}

type HubTab = "plan" | "matches" | "chat";

export default function LifestyleWorkspace({ onBack }: LifestyleWorkspaceProps) {
  const [tab, setTab] = useState<HubTab>("plan");
  const [plans, setPlans] = useState<DailyPlanItem[]>([]);
  const [planSummary, setPlanSummary] = useState("");
  const [outfitTags, setOutfitTags] = useState("minimalist, linen, sneakers");
  const [minTrust, setMinTrust] = useState(2);

  const [matches, setMatches] = useState<MatchScoreItem[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [chatText, setChatText] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    featuresApi.getMyPlans().then(setPlans).catch(() => {});
    featuresApi.getMyMatches().then((m) => {
      setMatches(m);
      if (m.length > 0) setSelectedMatchId(m[0].id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (tab === "chat" && selectedMatchId) {
      featuresApi.getMessages(selectedMatchId).then(setMessages).catch(() => {});
    }
  }, [tab, selectedMatchId]);

  const handleSavePlan = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const tags = outfitTags.split(",").map((t) => t.trim()).filter(Boolean);
    const saved = await featuresApi.saveTodayPlan(planSummary, tags, minTrust);
    setPlans((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
    setPlanSummary("");
    setStatusMsg("Today’s plan & outfit saved.");
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedMatchId || !chatText.trim()) return;
    const sent = await featuresApi.sendMessage(selectedMatchId, chatText.trim());
    setMessages((prev) => [...prev, sent]);
    setChatText("");
  };

  return (
    <div className="relative z-10 w-full max-w-[1040px] sanctuary-card rounded-[30px] p-6 sm:p-8 animate-welcome-rise">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D0ADFF]/15 pb-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {([
            { id: "plan", label: "Daily Plan & Outfit", icon: Calendar },
            { id: "matches", label: "Matches", icon: Sparkles },
            { id: "chat", label: "Trust Chat", icon: MessageCircle },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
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
                <option value={1}>Tier 01 (Discovery)</option>
                <option value={2}>Tier 02 (Daily Rhythm)</option>
                <option value={3}>Tier 03 (Candid)</option>
                <option value={4}>Tier 04 (Kindred)</option>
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
                <div key={p.id} className="recessed-well rounded-2xl border border-[#D0ADFF]/15 p-4">
                  <div className="flex items-center justify-between font-mono text-[10px] text-[#D0ADFF]">
                    <span>{p.planDate}</span>
                    <span>Tier 0{p.minTrustLevel}+</span>
                  </div>
                  <p className="mt-1 text-sm text-[#FFF7F3]">{p.planSummary}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "matches" && (
        <div className="space-y-4">
          <h3 className="font-display text-lg font-bold text-[#FFF7F3]">Deterministic Compatibility Matches</h3>
          {matches.length === 0 ? (
            <p className="text-sm text-[#FFF7F3]/70">
              No matches scored yet. Complete your story &amp; daily outfits to connect with kindred people.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {matches.map((m) => (
                <div key={m.id} className="chocolate-burgundy-card rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs text-[#F3D9B1]">
                    <span>{m.status}</span>
                    <span>{m.overallScore}% Match</span>
                  </div>
                  <p className="text-xs text-[#FFF7F3]/80">
                    Fashion: {m.fashionScore}% • Lifestyle: {m.lifestyleScore}%
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "chat" && (
        <div className="space-y-4">
          <h3 className="font-display text-lg font-bold text-[#FFF7F3]">Trust-Gated Conversations</h3>
          {!selectedMatchId ? (
            <p className="text-sm text-[#FFF7F3]/70">
              Chat unlocks once you reach Tier 04 (Kindred Circle) with a match.
            </p>
          ) : (
            <>
              <div className="recessed-well rounded-2xl p-4 h-60 overflow-y-auto space-y-2.5">
                {messages.map((msg) => (
                  <div key={msg.id} className="rounded-xl bg-[#210D35] px-3.5 py-2 text-sm text-[#FFF7F3]">
                    {msg.body}
                  </div>
                ))}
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
