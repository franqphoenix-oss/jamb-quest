import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

type TabIconName = 'home' | 'subjects' | 'practice' | 'progress';

interface TabIconProps {
  name: TabIconName;
  color: string;
  size?: number;
}

export function TabIcon({ name, color, size = 22 }: TabIconProps) {
  const common = {
    stroke: color,
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && (
        <>
          <Path {...common} d="M3 10.5 12 3l9 7.5" />
          <Path {...common} d="M5.5 9.5V21h13V9.5" />
          <Path {...common} d="M9 21v-7h6v7" />
        </>
      )}
      {name === 'subjects' && (
        <>
          <Path {...common} d="M4 5.5A3.5 3.5 0 0 1 7.5 2H20v17H7.5A3.5 3.5 0 0 0 4 22z" />
          <Path {...common} d="M4 5.5v16.5" />
          <Path {...common} d="M8 7h8M8 11h8M8 15h5" />
        </>
      )}
      {name === 'practice' && (
        <>
          <Circle {...common} cx="12" cy="12" r="9" />
          <Path {...common} d="m10 8 6 4-6 4z" />
        </>
      )}
      {name === 'progress' && (
        <>
          <Line {...common} x1="4" y1="20" x2="20" y2="20" />
          <Rect {...common} x="5" y="11" width="3.5" height="9" rx="1" />
          <Rect {...common} x="10.5" y="7" width="3.5" height="13" rx="1" />
          <Rect {...common} x="16" y="3" width="3.5" height="17" rx="1" />
        </>
      )}
    </Svg>
  );
}
