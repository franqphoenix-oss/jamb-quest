import Svg, { Circle, Path, Rect } from "react-native-svg";

import type { WeekStatus } from "@/types/subject";

interface WeekStatusIconProps {
  status: WeekStatus;
  color: string;
  size?: number;
}

export function WeekStatusIcon({
  status,
  color,
  size = 20,
}: WeekStatusIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {status === "completed" && (
        <>
          <Circle cx="12" cy="12" r="10" fill={color} />
          <Path
            d="m7 12 3.2 3.2L17.5 8"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      )}

      {status === "current" && (
        <>
          <Circle cx="12" cy="12" r="10" fill={color} />
          <Path d="m10 7 7 5-7 5z" fill="#FFFFFF" />
        </>
      )}

      {status === "locked" && (
        <>
          <Rect x="5" y="10" width="14" height="11" rx="2" fill={color} />
          <Path
            d="M8 10V7a4 4 0 0 1 8 0v3"
            stroke={color}
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
          <Circle cx="12" cy="15" r="1.2" fill="#FFFFFF" />
        </>
      )}
    </Svg>
  );
}
