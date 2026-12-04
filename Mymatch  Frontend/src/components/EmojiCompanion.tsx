interface EmojiCompanionProps {
  section: number;
  moodEmoji: string;
  name: string;
}

const SECTION_META = [
  {
    emoji: "🪞",
    badge: "Chapter 01 • Identity & Fit",
    title: "Every detail tells your story.",
    line: "Your name, build, and authentic self—shared with intention.",
  },
  {
    emoji: "🎓",
    badge: "Chapter 02 • Life & Culture",
    title: "Where you’ve been & who you are.",
    line: "Your work, college memories, roots, and what you’re feeling today.",
  },
  {
    emoji: "📸",
    badge: "Chapter 03 • Real & Unfiltered",
    title: "Stand tall. 100% real you.",
    line: "One unfiltered standing photo with your full face visible, plus favorite moments.",
  },
  {
    emoji: "🛡️",
    badge: "Chapter 04 • Privacy & Promise",
    title: "Your boundaries, your rules.",
    line: "Lock your address, phone, and past behind the exact Trust Tier you choose.",
  },
];

export default function EmojiCompanion({ section, moodEmoji, name }: EmojiCompanionProps) {
  const current = SECTION_META[section] || SECTION_META[0];

  return (
    <aside className="hidden lg:flex lg:col-span-4 flex-col justify-between chocolate-burgundy-card rounded-[30px] p-7 relative overflow-hidden">
      <div className="space-y-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#F3D9B1]/25 bg-[#1C0A08]/80 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F3D9B1]">
          {current.badge}
        </span>

        {/* Animated Floating Emoji Stage */}
        <div className="relative h-44 flex items-center justify-center">
          <div className="absolute h-36 w-36 rounded-full bg-[#D0ADFF]/15 blur-2xl animate-pulse" />
          <div className="relative flex items-center justify-center">
            <span
              key={section}
              className="text-7xl select-none animate-welcome-rise drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)]"
            >
              {current.emoji}
            </span>
            <span
              className="absolute -top-3 -right-7 text-3xl animate-bounce"
              title="Current Mood"
            >
              {moodEmoji}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-display text-2xl font-bold text-[#FFF7F3] leading-snug">
            {current.title}
          </h3>
          <p className="text-sm text-[#FFF7F3]/75 leading-relaxed">{current.line}</p>
        </div>
      </div>

      <div className="mt-8 chocolate-well rounded-2xl border border-[#F3D9B1]/15 p-4 space-y-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F3D9B1]/80">
          {name}’s Progress
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx <= section ? "bg-[#F3D9B1]" : "bg-white/10"
              }`}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
