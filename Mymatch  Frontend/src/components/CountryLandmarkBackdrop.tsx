import { CountryInfo, LandmarkStyle } from "../data/countries";

interface CountryLandmarkBackdropProps {
  country: CountryInfo | null;
}

function LandmarkSvg({ style, accent }: { style: LandmarkStyle; accent: string }) {
  switch (style) {
    case "taj_mahal":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M40 210h240M70 210V135h180v75M115 135c0-35 20-58 45-70 25 12 45 35 45 70M160 65V42" />
          <path d="M55 210V95l7-14 7 14v115M251 210V95l7-14 7 14v115" />
          <path d="M135 210v-42c0-15 50-15 50 0v42" />
        </g>
      );
    case "mosque_arch":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M35 210h250M80 210V130h160v80M125 130c0-30 15-52 35-62 20 10 35 32 35 62M160 68V45" />
          <path d="M58 210V78l8-18 8 18v132M246 210V78l8-18 8 18v132" />
          <path d="M140 210v-38c0-14 40-14 40 0v38" />
        </g>
      );
    case "burj_spire":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M60 210h200M160 24v186M146 210l6-120h16l6 120M130 210l12-78h36l12 78M112 210l16-42h64l16 42" />
        </g>
      );
    case "pyramid":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M25 210h270M45 210l75-115 75 115M150 210l65-90 65 90" />
          <circle cx="245" cy="70" r="18" strokeDasharray="3 3" />
        </g>
      );
    case "eiffel":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M70 210h180M160 30v18M152 48l-10 72-38 90M168 48l10 72 38 90M124 148h72M138 112h44M130 210c8-24 52-24 60 0" />
        </g>
      );
    case "colosseum":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M40 210h240M55 210V112c30-16 180-16 210 0v98M55 144h210M55 176h210" />
          <path d="M85 210v-22a10 10 0 0 1 20 0v22M125 210v-22a10 10 0 0 1 20 0v22M165 210v-22a10 10 0 0 1 20 0v22M205 210v-22a10 10 0 0 1 20 0v22" />
        </g>
      );
    case "big_ben":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M60 210h200M132 210V92h56v118M132 92l28-56 28 56M160 36V22" />
          <circle cx="160" cy="118" r="14" />
          <path d="M160 110v8l6 4" />
        </g>
      );
    case "liberty":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M70 210h180M125 210v-44h70v44M142 166l6-76h24l6 76M145 90l-14-36M131 54l-4-14M127 36l4-8 4 8" />
          <circle cx="160" cy="76" r="10" />
        </g>
      );
    case "christ_redeemer":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M40 210c30-46 75-62 120-62s90 16 120 62" />
          <path d="M160 148V64M106 90h108" />
          <circle cx="160" cy="54" r="9" />
        </g>
      );
    case "fuji_torii":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M30 210l85-105h90l85 105M128 124c12 10 52 10 64 0" />
          <path d="M118 210v-58M202 210v-58M104 152h112M112 168h96" />
        </g>
      );
    case "opera_house":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M30 210h260M55 210c15-55 55-82 75-82-5 35 12 65 25 82M120 210c18-68 62-96 86-96-6 40 12 72 28 96M196 210c16-44 46-66 66-66-4 28 8 50 18 66" />
        </g>
      );
    case "marina_bay":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M40 210h240M80 210l12-112h20l12 112M140 210l12-112h20l12 112M200 210l12-112h20l12 112" />
          <path d="M62 98c40-14 156-14 196 0l-10 14H72z" />
        </g>
      );
    case "parthenon":
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M45 210h230M65 210v-14h190v14M70 112h180l-90-42z" />
          <path d="M85 112v84M115 112v84M145 112v84M175 112v84M205 112v84M235 112v84" />
        </g>
      );
    case "mountain_peak":
    default:
      return (
        <g stroke={accent} strokeWidth="1.4" fill="none">
          <path d="M20 210l85-115 48 64 52-88 95 139" />
          <path d="M86 121l19 14 21-11M184 98l21 15 20-12" strokeDasharray="3 3" />
        </g>
      );
  }
}

export default function CountryLandmarkBackdrop({ country }: CountryLandmarkBackdropProps) {
  if (!country) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-all duration-700" aria-hidden="true">
      {/* Famous Place Architectural Silhouette */}
      <svg
        viewBox="0 0 320 230"
        className="absolute bottom-0 right-4 sm:right-12 w-72 sm:w-96 lg:w-[460px] opacity-[0.22] transition-all duration-700"
      >
        <LandmarkSvg style={country.silhouette} accent={country.accentColor} />
      </svg>
    </div>
  );
}
