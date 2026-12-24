import type { CalendarIllustrationId } from "../i18n/calendar";

interface CropCalendarIllustrationProps {
  kind: CalendarIllustrationId;
  className?: string;
}

/**
 * Lightweight, offline-safe custom SVG field illustrations for the 30-second
 * Moroccan crop calendar cards. Uses Naturella's forest / gold / ivory palette.
 */
export function CropCalendarIllustration({
  kind,
  className = "h-full w-full",
}: CropCalendarIllustrationProps) {
  return (
    <svg
      viewBox="0 0 360 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Shared warm sky / parchment backdrop */}
      <rect width="360" height="156" fill={BACKDROP_BY_KIND[kind]} />

      {/* Subtle distant Atlas hills */}
      <path
        d="M0 116 C65 86, 130 124, 198 96 C262 72, 315 104, 360 88 L360 156 L0 156 Z"
        fill="#1F4134"
        fillOpacity="0.08"
      />
      <path
        d="M0 128 C95 108, 175 138, 260 116 C310 104, 340 118, 360 112 L360 156 L0 156 Z"
        fill="#1F4134"
        fillOpacity="0.14"
      />

      {kind === "pruning" && (
        <>
          <circle cx="294" cy="40" r="22" fill="#E3C77C" fillOpacity="0.45" />
          {/* Trunk & canopy */}
          <path d="M126 146 L132 94 L144 94 L152 146 Z" fill="#5D4430" />
          <path
            d="M136 102 C116 84, 98 76, 84 68 M140 96 C154 78, 178 66, 202 58 M136 86 C134 68, 140 52, 148 40"
            stroke="#5D4430"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="90" cy="64" r="22" fill="#3C6B4D" fillOpacity="0.88" />
          <circle cx="148" cy="44" r="25" fill="#2E5740" />
          <circle cx="196" cy="60" r="20" fill="#4D7E5B" fillOpacity="0.9" />
          {/* Pruning shears */}
          <g transform="translate(216 64) rotate(-22)">
            <path d="M0 24 L26 12" stroke="#1F4134" strokeWidth="5" strokeLinecap="round" />
            <path d="M4 34 L28 16" stroke="#C69D48" strokeWidth="5" strokeLinecap="round" />
            <path d="M24 14 L46 4 C42 14, 34 18, 24 14 Z" fill="#E9ECE9" stroke="#1F4134" strokeWidth="2" />
            <path d="M26 15 L45 24 C36 27, 29 22, 26 15 Z" fill="#D4DBD5" stroke="#1F4134" strokeWidth="2" />
            <circle cx="25" cy="14" r="3" fill="#C69D48" />
          </g>
          {/* Falling twig */}
          <path d="M244 114 L276 126" stroke="#5D4430" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="264" cy="116" rx="7" ry="3.5" transform="rotate(-24 264 116)" fill="#628C5C" />
        </>
      )}

      {kind === "compost" && (
        <>
          <circle cx="76" cy="36" r="18" fill="#E3C77C" fillOpacity="0.45" />
          {/* Rain drops */}
          <path d="M246 28 L242 42 M268 34 L264 48 M290 26 L286 40" stroke="#4D7D94" strokeWidth="2.5" strokeLinecap="round" />
          {/* Almond / olive tree base */}
          <rect x="116" y="42" width="16" height="96" rx="6" fill="#5D4430" />
          <circle cx="124" cy="36" r="32" fill="#2E5740" />
          <circle cx="96" cy="48" r="20" fill="#4C7D5A" />
          <circle cx="154" cy="46" r="22" fill="#3B684A" />
          {/* Rich compost mound around roots */}
          <path d="M72 140 C92 110, 158 110, 178 140 Z" fill="#6D4A2E" />
          <path d="M88 136 C106 118, 144 118, 162 136 Z" fill="#4E341F" />
          {/* Wheelbarrow */}
          <g transform="translate(206 96)">
            <path d="M16 14 L78 14 L68 34 L26 34 Z" fill="#C69D48" stroke="#1F4134" strokeWidth="2" />
            <path d="M16 14 L2 6 M26 34 L22 44 M62 34 L76 42" stroke="#1F4134" strokeWidth="3" strokeLinecap="round" />
            <circle cx="80" cy="42" r="9" fill="#5D4430" stroke="#1F4134" strokeWidth="2" />
            <path d="M24 14 C36 2, 58 2, 70 14 Z" fill="#6D4A2E" />
          </g>
        </>
      )}

      {kind === "bloom" && (
        <>
          <circle cx="298" cy="40" r="22" fill="#F2C86A" fillOpacity="0.65" />
          {/* Flowering branch */}
          <path d="M20 116 C86 86, 154 78, 250 58" stroke="#5D4430" strokeWidth="6" strokeLinecap="round" />
          <path d="M126 84 C146 66, 166 56, 192 40" stroke="#5D4430" strokeWidth="4" strokeLinecap="round" />
          {/* Leaves */}
          <ellipse cx="90" cy="100" rx="14" ry="7" transform="rotate(-24 90 100)" fill="#3B6B4D" />
          <ellipse cx="192" cy="84" rx="15" ry="7" transform="rotate(18 192 84)" fill="#4D7F5D" />
          {/* Blossoms */}
          {[
            [114, 72],
            [158, 60],
            [204, 44],
            [244, 62],
          ].map(([cx, cy], idx) => (
            <g key={idx} transform={`translate(${cx} ${cy})`}>
              <circle cx="0" cy="-9" r="6" fill="#FFFFFF" stroke="#E5B9A8" strokeWidth="1.5" />
              <circle cx="9" cy="-2" r="6" fill="#FFF7F2" stroke="#E5B9A8" strokeWidth="1.5" />
              <circle cx="5" cy="8" r="6" fill="#FFFFFF" stroke="#E5B9A8" strokeWidth="1.5" />
              <circle cx="-6" cy="8" r="6" fill="#FFF7F2" stroke="#E5B9A8" strokeWidth="1.5" />
              <circle cx="-9" cy="-2" r="6" fill="#FFFFFF" stroke="#E5B9A8" strokeWidth="1.5" />
              <circle cx="0" cy="0" r="4.5" fill="#E3B23C" />
            </g>
          ))}
          {/* Bee */}
          <g transform="translate(274 96)">
            <ellipse cx="-6" cy="-10" rx="9" ry="5" transform="rotate(-28 -6 -10)" fill="#FFFFFF" fillOpacity="0.85" />
            <ellipse cx="5" cy="-10" rx="8" ry="4.5" transform="rotate(24 5 -10)" fill="#FFFFFF" fillOpacity="0.8" />
            <ellipse cx="0" cy="0" rx="12" ry="8" fill="#E9B93B" stroke="#2D2618" strokeWidth="2" />
            <path d="M-4 -7 V7 M3 -7 V7" stroke="#2D2618" strokeWidth="3" />
            <circle cx="-9" cy="-1" r="1.5" fill="#2D2618" />
          </g>
        </>
      )}

      {kind === "pest_watch" && (
        <>
          <circle cx="68" cy="36" r="18" fill="#E3C77C" fillOpacity="0.45" />
          {/* Large olive/citrus leaf */}
          <path
            d="M84 114 C94 52, 162 28, 226 42 C214 102, 152 132, 84 114 Z"
            fill="#3B6D4D"
            stroke="#1F4134"
            strokeWidth="2.5"
          />
          <path d="M90 110 C130 84, 174 62, 220 46" stroke="#85AB81" strokeWidth="2.5" strokeLinecap="round" />
          {/* Magnifying glass inspecting leaf */}
          <g transform="translate(184 58)">
            <circle cx="24" cy="24" r="24" fill="#FFFFFF" fillOpacity="0.55" stroke="#1F4134" strokeWidth="4" />
            <circle cx="16" cy="20" r="3" fill="#B65B3A" />
            <circle cx="26" cy="28" r="2.5" fill="#B65B3A" />
            <circle cx="30" cy="18" r="2" fill="#8B4027" />
            <path d="M41 42 L68 68" stroke="#5D4430" strokeWidth="7" strokeLinecap="round" />
          </g>
          {/* Warning pill icon */}
          <circle cx="288" cy="44" r="16" fill="#B65B3A" fillOpacity="0.18" stroke="#B65B3A" strokeWidth="2" />
          <path d="M288 35 V47 M288 52 V53" stroke="#9B3D20" strokeWidth="3" strokeLinecap="round" />
        </>
      )}

      {kind === "citrus_care" && (
        <>
          <circle cx="294" cy="38" r="22" fill="#F2C86A" fillOpacity="0.6" />
          {/* Citrus tree */}
          <rect x="148" y="88" width="14" height="54" rx="5" fill="#5D4430" />
          <circle cx="155" cy="64" r="40" fill="#2E5B41" />
          <circle cx="122" cy="74" r="26" fill="#3D7051" />
          <circle cx="188" cy="74" r="26" fill="#3D7051" />
          {/* Bright Moroccan oranges */}
          {[
            [132, 54],
            [168, 48],
            [148, 76],
            [184, 70],
            [118, 78],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="7.5" fill="#E38A2B" stroke="#A65514" strokeWidth="1.2" />
          ))}
          {/* Subtle water drop */}
          <path
            d="M254 88 C254 88, 240 108, 240 116 C240 124, 246 130, 254 130 C262 130, 268 124, 268 116 C268 108, 254 88, 254 88 Z"
            fill="#4D89A3"
          />
          <circle cx="249" cy="116" r="3" fill="#BFE4F2" />
        </>
      )}

      {kind === "irrigation" && (
        <>
          {/* Early morning sun */}
          <circle cx="72" cy="44" r="24" fill="#F4C765" fillOpacity="0.7" />
          <path d="M72 10 V20 M38 44 H48 M96 44 H106 M48 20 L55 27 M96 20 L89 27" stroke="#C69D48" strokeWidth="2.5" strokeLinecap="round" />
          {/* Drip pipe */}
          <rect x="20" y="92" width="320" height="8" rx="4" fill="#2A3A34" />
          {/* Emitters + drops */}
          {[76, 150, 224, 298].map((x) => (
            <g key={x}>
              <rect x={x - 5} y="96" width="10" height="8" rx="2" fill="#C69D48" />
              <path
                d={`M${x} 108 C${x} 108, ${x - 6} 118, ${x - 6} 122 C${x - 6} 126, ${x - 3} 129, ${x} 129 C${x + 3} 129, ${x + 6} 126, ${x + 6} 122 C${x + 6} 118, ${x} 108, ${x} 108 Z`}
                fill="#3E88A8"
              />
              <ellipse cx={x} cy="138" rx="18" ry="5" fill="#3E88A8" fillOpacity="0.22" />
            </g>
          ))}
          {/* Young sprout */}
          <path d="M186 136 V78" stroke="#3B6B4D" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="174" cy="82" rx="12" ry="6" transform="rotate(-24 174 82)" fill="#4C845C" />
          <ellipse cx="198" cy="76" rx="12" ry="6" transform="rotate(20 198 76)" fill="#356647" />
        </>
      )}

      {kind === "heat_guard" && (
        <>
          {/* Strong Chergui sun */}
          <circle cx="290" cy="48" r="28" fill="#E3974A" fillOpacity="0.72" />
          <circle cx="290" cy="48" r="18" fill="#F2C86A" />
          {/* Hot wind ribbons */}
          <path d="M40 44 C90 30, 140 58, 198 42" stroke="#C68348" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.7" />
          <path d="M56 62 C110 48, 160 76, 214 60" stroke="#C68348" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.55" />
          {/* Shade tree + mulch layer */}
          <rect x="128" y="88" width="14" height="44" rx="4" fill="#5D4430" />
          <circle cx="135" cy="74" r="30" fill="#2E5B41" />
          <circle cx="108" cy="82" r="20" fill="#3D7051" />
          <circle cx="162" cy="82" r="20" fill="#3D7051" />
          {/* Golden straw mulch */}
          <path d="M84 134 C104 120, 168 120, 186 134 Z" fill="#D5B263" />
          <path d="M98 132 L114 126 M126 132 L144 125 M152 132 L170 127" stroke="#A67E32" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {kind === "mulching" && (
        <>
          <circle cx="290" cy="36" r="18" fill="#E3C77C" fillOpacity="0.5" />
          {/* Tomato / vegetable plant under drip */}
          <path d="M126 132 V58" stroke="#2E5B41" strokeWidth="4" strokeLinecap="round" />
          <path d="M126 102 L96 86 M126 94 L156 80 M126 74 L104 60" stroke="#3B6D4D" strokeWidth="3" strokeLinecap="round" />
          <circle cx="102" cy="96" r="9" fill="#C94B38" />
          <circle cx="148" cy="88" r="8" fill="#D95B43" />
          <circle cx="116" cy="70" r="6" fill="#70A35A" />
          {/* Second plant */}
          <path d="M236 132 V72" stroke="#2E5B41" strokeWidth="4" strokeLinecap="round" />
          <circle cx="220" cy="92" r="8" fill="#C94B38" />
          <circle cx="250" cy="98" r="7" fill="#D95B43" />
          {/* Mulch blanket */}
          <path d="M40 134 Q180 116 320 134 L320 144 L40 144 Z" fill="#C7A258" />
          <path d="M62 136 L86 132 M136 133 L166 130 M220 132 L252 130 M276 135 L302 132" stroke="#8C6B2A" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {kind === "almond_care" && (
        <>
          <circle cx="72" cy="38" r="20" fill="#E3C77C" fillOpacity="0.5" />
          {/* Almond pods hanging */}
          <path d="M52 54 C132 42, 212 52, 298 40" stroke="#5D4430" strokeWidth="5.5" strokeLinecap="round" />
          {[
            [116, 78],
            [184, 84],
            [248, 72],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <path d={`M${cx} ${cy - 30} V${cy - 12}`} stroke="#5D4430" strokeWidth="2" />
              <ellipse cx={cx} cy={cy} rx="11" ry="16" fill="#9EBA85" stroke="#3B684A" strokeWidth="1.8" />
              <ellipse cx={cx} cy={cy + 2} rx="6.5" ry="10" fill="#A67642" />
            </g>
          ))}
          {/* Harvest basket */}
          <path d="M132 114 H228 L216 142 H144 Z" fill="#C69D48" stroke="#6D4A2E" strokeWidth="2" />
          <path d="M140 124 H220 M144 134 H216" stroke="#8B6328" strokeWidth="1.5" />
        </>
      )}

      {kind === "tomato_care" && (
        <>
          <circle cx="298" cy="36" r="18" fill="#E3C77C" fillOpacity="0.5" />
          {/* Trellis stakes */}
          <path d="M98 42 V140 M180 42 V140 M262 42 V140" stroke="#6D4A2E" strokeWidth="4" strokeLinecap="round" />
          <path d="M84 62 H276 M84 96 H276" stroke="#8F7347" strokeWidth="2" />
          {/* Vines & tomatoes */}
          {[98, 180, 262].map((x) => (
            <g key={x}>
              <path d={`M${x} 134 C${x - 14} 112, ${x + 14} 84, ${x} 52`} stroke="#2E6342" strokeWidth="3.5" fill="none" />
              <circle cx={x - 10} cy={86} r="7.5" fill="#C94B38" />
              <circle cx={x + 11} cy={104} r="7" fill="#D85B43" />
            </g>
          ))}
          {/* Sticky trap icon */}
          <rect x="210" y="54" width="22" height="28" rx="3" fill="#F2C84B" stroke="#B68B1B" strokeWidth="1.5" />
        </>
      )}

      {kind === "harvest" && (
        <>
          <circle cx="292" cy="36" r="20" fill="#E3C77C" fillOpacity="0.55" />
          {/* Olive branch with olives */}
          <path d="M44 62 C118 52, 182 58, 250 42" stroke="#5D4430" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="102" cy="52" rx="14" ry="6" transform="rotate(-18 102 52)" fill="#4D7E5B" />
          <ellipse cx="176" cy="48" rx="14" ry="6" transform="rotate(14 176 48)" fill="#356647" />
          <ellipse cx="118" cy="70" rx="7" ry="10" fill="#3B4D2B" />
          <ellipse cx="152" cy="74" rx="7.5" ry="10.5" fill="#493342" />
          <ellipse cx="196" cy="68" rx="7" ry="10" fill="#2E3D22" />
          {/* Woven crate / basket */}
          <g transform="translate(116 98)">
            <rect x="0" y="10" width="128" height="36" rx="6" fill="#C69D48" stroke="#6D4A2E" strokeWidth="2" />
            <path d="M0 22 H128 M0 34 H128 M32 10 V46 M64 10 V46 M96 10 V46" stroke="#8C6326" strokeWidth="1.8" />
            {/* Olives piled on top */}
            <circle cx="26" cy="8" r="7" fill="#3B4D2B" />
            <circle cx="42" cy="6" r="7.5" fill="#493342" />
            <circle cx="60" cy="7" r="7" fill="#2E3D22" />
            <circle cx="78" cy="5" r="7.5" fill="#3B4D2B" />
            <circle cx="96" cy="8" r="7" fill="#493342" />
          </g>
        </>
      )}

      {kind === "soil_prep" && (
        <>
          <circle cx="76" cy="38" r="20" fill="#E3C77C" fillOpacity="0.45" />
          {/* Rain cloud */}
          <path
            d="M236 46 C236 36, 246 28, 258 30 C264 20, 282 20, 288 32 C298 32, 304 40, 304 48 C304 54, 298 58, 292 58 H242 C238 58, 236 52, 236 46 Z"
            fill="#8CAAB6"
          />
          <path d="M252 66 L248 78 M272 68 L268 80 M290 66 L286 78" stroke="#4D89A3" strokeWidth="2.5" strokeLinecap="round" />
          {/* Furrows */}
          <path d="M24 128 C96 114, 180 114, 336 128" stroke="#6D4A2E" strokeWidth="10" strokeLinecap="round" />
          <path d="M24 142 C108 130, 196 130, 336 142" stroke="#513621" strokeWidth="10" strokeLinecap="round" />
          {/* Wheat sprouts */}
          {[92, 146, 200, 254].map((x) => (
            <g key={x}>
              <path d={`M${x} 118 V92`} stroke="#4C845C" strokeWidth="3" strokeLinecap="round" />
              <ellipse cx={x - 6} cy="98" rx="6" ry="3" transform={`rotate(-30 ${x - 6} 98)`} fill="#5C9468" />
              <ellipse cx={x + 6} cy="96" rx="6" ry="3" transform={`rotate(28 ${x + 6} 96)`} fill="#3B6D4D" />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

const BACKDROP_BY_KIND: Record<CalendarIllustrationId, string> = {
  pruning: "#EEF2EA",
  compost: "#EFEBE0",
  bloom: "#FBF3E8",
  pest_watch: "#EDF2EC",
  citrus_care: "#F7F1E2",
  irrigation: "#E8F1F4",
  heat_guard: "#F9EEE0",
  mulching: "#F3EFE3",
  almond_care: "#F1EEE4",
  tomato_care: "#EEF3E8",
  harvest: "#F4EFE2",
  soil_prep: "#ECEAE2",
};
