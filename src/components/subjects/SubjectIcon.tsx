import Svg, { Circle, Line, Path, Rect } from "react-native-svg";

import type { SubjectId } from "@/types/subject";

interface SubjectIconProps {
  subjectId: SubjectId;
  color: string;
  size?: number;
}

export function SubjectIcon({ subjectId, color, size = 30 }: SubjectIconProps) {
  const common = {
    stroke: color,
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none" as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      {subjectId === "mathematics" && (
        <>
          <Rect {...common} x="4" y="3" width="24" height="26" rx="4" />
          <Rect {...common} x="8" y="7" width="16" height="5" rx="1" />
          <Path {...common} d="M9 17h2m4 0h2m4 0h2M9 23h2m4 0h2m4 0h2" />
        </>
      )}

      {subjectId === "physics" && (
        <>
          <Path
            {...common}
            d="M16 3C21 3 25 9 25 16s-4 13-9 13S7 23 7 16 11 3 16 3Z"
          />
          <Path
            {...common}
            d="M4 9c2.5-4 9-4 15 0s9 10 7 14-9 4-15 0S2 13 4 9Z"
          />
          <Path
            {...common}
            d="M4 23c-2-4 1-10 7-14s13-4 15 0-1 10-7 14-13 4-15 0Z"
          />
          <Circle cx="16" cy="16" r="2.5" fill={color} />
        </>
      )}

      {subjectId === "chemistry" && (
        <>
          <Path
            {...common}
            d="M12 4h8M14 4v9L7 25a2 2 0 0 0 2 3h14a2 2 0 0 0 2-3l-7-12V4"
          />
          <Path {...common} d="M10 22h12M12 18h8" />
        </>
      )}

      {subjectId === "english" && (
        <>
          <Path
            {...common}
            d="M5 5.5A3.5 3.5 0 0 1 8.5 2H27v24H8.5A3.5 3.5 0 0 0 5 29z"
          />
          <Path {...common} d="M5 5.5V29" />
          <Line {...common} x1="10" y1="9" x2="22" y2="9" />
          <Line {...common} x1="10" y1="14" x2="22" y2="14" />
          <Line {...common} x1="10" y1="19" x2="19" y2="19" />
        </>
      )}
    </Svg>
  );
}
