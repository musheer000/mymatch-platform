interface CountryFlagProps {
  code: string;
  className?: string;
}

/**
 * Inline SVG flags for all 30 countries so flags render crisply on Windows, macOS, Linux, and mobile
 * (Windows browsers do not render regional-indicator flag emojis).
 */
export default function CountryFlag({ code, className = "h-4 w-6 rounded-[3px] shrink-0 shadow-sm" }: CountryFlagProps) {
  const renderFlag = () => {
    switch (code) {
      case "IN":
        return (
          <>
            <rect width="24" height="5.33" fill="#FF9933" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.67" width="24" height="5.33" fill="#138808" />
            <circle cx="12" cy="8" r="2" stroke="#000080" strokeWidth="0.7" fill="none" />
          </>
        );
      case "PK":
        return (
          <>
            <rect width="24" height="16" fill="#01411C" />
            <rect width="6" height="16" fill="#FFFFFF" />
            <circle cx="15" cy="8" r="4" fill="#FFFFFF" />
            <circle cx="16.2" cy="7.2" r="3.4" fill="#01411C" />
          </>
        );
      case "AE":
        return (
          <>
            <rect x="6" width="18" height="5.33" fill="#00732F" />
            <rect x="6" y="5.33" width="18" height="5.34" fill="#FFFFFF" />
            <rect x="6" y="10.67" width="18" height="5.33" fill="#000000" />
            <rect width="6" height="16" fill="#FF0000" />
          </>
        );
      case "SA":
        return (
          <>
            <rect width="24" height="16" fill="#006C35" />
            <path d="M6 10.5h12M7 7h10" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          </>
        );
      case "QA":
        return (
          <>
            <rect width="24" height="16" fill="#8D1B3D" />
            <polygon points="0,0 7,0 9,2 7,4 9,6 7,8 9,10 7,12 9,14 7,16 0,16" fill="#FFFFFF" />
          </>
        );
      case "EG":
        return (
          <>
            <rect width="24" height="5.33" fill="#CE1126" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.67" width="24" height="5.33" fill="#000000" />
            <circle cx="12" cy="8" r="1.4" fill="#C09300" />
          </>
        );
      case "MA":
        return (
          <>
            <rect width="24" height="16" fill="#C1272D" />
            <polygon points="12,4.5 13.2,8.2 17,8.2 13.9,10.3 15,14 12,11.8 9,14 10.1,10.3 7,8.2 10.8,8.2" stroke="#006233" strokeWidth="0.9" fill="none" />
          </>
        );
      case "TR":
        return (
          <>
            <rect width="24" height="16" fill="#E30A17" />
            <circle cx="10.5" cy="8" r="3.6" fill="#FFFFFF" />
            <circle cx="11.6" cy="8" r="2.9" fill="#E30A17" />
            <circle cx="15" cy="8" r="1.1" fill="#FFFFFF" />
          </>
        );
      case "FR":
        return (
          <>
            <rect width="8" height="16" fill="#002395" />
            <rect x="8" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" width="8" height="16" fill="#ED2939" />
          </>
        );
      case "IT":
        return (
          <>
            <rect width="8" height="16" fill="#009246" />
            <rect x="8" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" width="8" height="16" fill="#CE2B37" />
          </>
        );
      case "GB":
        return (
          <>
            <rect width="24" height="16" fill="#012169" />
            <path d="M0 0l24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M0 0l24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.2" />
            <path d="M12 0v16M0 8h24" stroke="#FFFFFF" strokeWidth="4" />
            <path d="M12 0v16M0 8h24" stroke="#C8102E" strokeWidth="2.2" />
          </>
        );
      case "ES":
        return (
          <>
            <rect width="24" height="4" fill="#AA151B" />
            <rect y="4" width="24" height="8" fill="#F1BF00" />
            <rect y="12" width="24" height="4" fill="#AA151B" />
          </>
        );
      case "CH":
        return (
          <>
            <rect width="24" height="16" fill="#D52B1E" />
            <rect x="10" y="3.5" width="4" height="9" fill="#FFFFFF" />
            <rect x="7.5" y="6" width="9" height="4" fill="#FFFFFF" />
          </>
        );
      case "GR":
        return (
          <>
            <rect width="24" height="16" fill="#0D5EAF" />
            <rect y="2" width="24" height="2" fill="#FFFFFF" />
            <rect y="6" width="24" height="2" fill="#FFFFFF" />
            <rect y="10" width="24" height="2" fill="#FFFFFF" />
            <rect y="14" width="24" height="2" fill="#FFFFFF" />
            <rect width="10" height="8" fill="#0D5EAF" />
            <rect x="4" width="2" height="8" fill="#FFFFFF" />
            <rect y="3" width="10" height="2" fill="#FFFFFF" />
          </>
        );
      case "DE":
        return (
          <>
            <rect width="24" height="5.33" fill="#000000" />
            <rect y="5.33" width="24" height="5.34" fill="#DD0000" />
            <rect y="10.67" width="24" height="5.33" fill="#FFCE00" />
          </>
        );
      case "NL":
        return (
          <>
            <rect width="24" height="5.33" fill="#AE1C28" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.67" width="24" height="5.33" fill="#21468B" />
          </>
        );
      case "US":
        return (
          <>
            <rect width="24" height="16" fill="#B22234" />
            <rect y="2.3" width="24" height="1.8" fill="#FFFFFF" />
            <rect y="6" width="24" height="1.8" fill="#FFFFFF" />
            <rect y="9.7" width="24" height="1.8" fill="#FFFFFF" />
            <rect y="13.4" width="24" height="1.8" fill="#FFFFFF" />
            <rect width="10" height="8.5" fill="#3C3B6E" />
          </>
        );
      case "CA":
        return (
          <>
            <rect width="6" height="16" fill="#FF0000" />
            <rect x="6" width="12" height="16" fill="#FFFFFF" />
            <rect x="18" width="6" height="16" fill="#FF0000" />
            <polygon points="12,4 13.5,8 16,7.5 14,10 14.5,12 12,11 9.5,12 10,10 8,7.5 10.5,8" fill="#FF0000" />
          </>
        );
      case "BR":
        return (
          <>
            <rect width="24" height="16" fill="#009B3A" />
            <polygon points="12,2 21,8 12,14 3,8" fill="#FEDF00" />
            <circle cx="12" cy="8" r="3" fill="#002776" />
          </>
        );
      case "AR":
        return (
          <>
            <rect width="24" height="5.33" fill="#74ACDF" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.67" width="24" height="5.33" fill="#74ACDF" />
            <circle cx="12" cy="8" r="1.6" fill="#F6B40E" />
          </>
        );
      case "PE":
        return (
          <>
            <rect width="8" height="16" fill="#D91023" />
            <rect x="8" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" width="8" height="16" fill="#D91023" />
          </>
        );
      case "CO":
        return (
          <>
            <rect width="24" height="8" fill="#FCD116" />
            <rect y="8" width="24" height="4" fill="#003893" />
            <rect y="12" width="24" height="4" fill="#CE1126" />
          </>
        );
      case "CL":
        return (
          <>
            <rect width="24" height="8" fill="#FFFFFF" />
            <rect y="8" width="24" height="8" fill="#D52B1E" />
            <rect width="8" height="8" fill="#0039A6" />
            <circle cx="4" cy="4" r="1.3" fill="#FFFFFF" />
          </>
        );
      case "ZA":
        return (
          <>
            <rect width="24" height="8" fill="#DE3831" />
            <rect y="8" width="24" height="8" fill="#002395" />
            <polygon points="0,0 10,8 0,16" fill="#000000" />
            <path d="M0 0l10 8-10 8M10 8h14" stroke="#007A4D" strokeWidth="2.8" fill="none" />
          </>
        );
      case "KE":
        return (
          <>
            <rect width="24" height="4.5" fill="#000000" />
            <rect y="5.5" width="24" height="5" fill="#BB0000" />
            <rect y="11.5" width="24" height="4.5" fill="#006600" />
            <ellipse cx="12" cy="8" rx="1.6" ry="3.2" fill="#FFFFFF" />
          </>
        );
      case "NG":
        return (
          <>
            <rect width="8" height="16" fill="#008751" />
            <rect x="8" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" width="8" height="16" fill="#008751" />
          </>
        );
      case "JP":
        return (
          <>
            <rect width="24" height="16" fill="#FFFFFF" />
            <circle cx="12" cy="8" r="4.2" fill="#BC002D" />
          </>
        );
      case "KR":
        return (
          <>
            <rect width="24" height="16" fill="#FFFFFF" />
            <circle cx="12" cy="8" r="3.8" fill="#CD2E3A" />
            <path d="M8.2 8a3.8 3.8 0 0 0 7.6 0z" fill="#0047A0" />
          </>
        );
      case "SG":
        return (
          <>
            <rect width="24" height="8" fill="#EF3340" />
            <rect y="8" width="24" height="8" fill="#FFFFFF" />
            <circle cx="5.5" cy="4" r="2.2" fill="#FFFFFF" />
            <circle cx="6.3" cy="4" r="1.8" fill="#EF3340" />
          </>
        );
      case "AU":
        return (
          <>
            <rect width="24" height="16" fill="#00008B" />
            <rect width="10" height="7" fill="#012169" />
            <path d="M5 0v7M0 3.5h10" stroke="#FFFFFF" strokeWidth="1.5" />
            <path d="M5 0v7M0 3.5h10" stroke="#FF0000" strokeWidth="0.8" />
            <circle cx="18" cy="5" r="1" fill="#FFFFFF" />
            <circle cx="16" cy="11" r="1.2" fill="#FFFFFF" />
          </>
        );
      default:
        return <rect width="24" height="16" fill="#210D35" />;
    }
  };

  return (
    <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
      {renderFlag()}
    </svg>
  );
}
