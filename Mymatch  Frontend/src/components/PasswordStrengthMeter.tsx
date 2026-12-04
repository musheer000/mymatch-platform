interface PasswordStrengthMeterProps {
  password: string;
}

export default function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const checks = [
    password.length >= 12,
    /[A-Z]/.test(password) && /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;

  const labels = ["At least 12 characters", "Getting there", "Good", "Strong", "Perfect"];
  const barColors = [
    "bg-[#D0ADFF]/15",
    "bg-rose-400",
    "bg-amber-300",
    "bg-[#D0ADFF]",
    "bg-[#FFF7F3]",
  ];

  return (
    <div className="mt-2.5 space-y-1.5">
      <div className="grid grid-cols-4 gap-1.5">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={`h-1 rounded-full transition-colors duration-300 ${
              idx < score ? barColors[score] : "bg-[#D0ADFF]/15"
            }`}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px] font-mono text-[#D0ADFF]/75">
        <span>{password.length === 0 ? "At least 12 characters" : labels[score]}</span>
        <span>{password.length}/128</span>
      </div>
    </div>
  );
}
