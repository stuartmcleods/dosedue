import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName = 'today' | 'history' | 'progress' | 'meds' | 'plus' | 'settings' | 'check' | 'bell' | 'chevron' | 'close' | 'box';

export function Icon({ name, size = 24, color = '#000' }: { name: IconName; size?: number; color?: string }) {
  const p = { stroke: color, strokeWidth: 2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'today' && (<><Circle cx={12} cy={12} r={9} {...p} /><Path d="M12 7v5l3 2" {...p} /></>)}
      {name === 'history' && (<><Rect x={3.5} y={5} width={17} height={15} rx={3} {...p} /><Path d="M3.5 10h17M8 3v4M16 3v4" {...p} /></>)}
      {name === 'progress' && <Path d="M4 19V5M4 19h16M8 15l3-4 3 2 5-6" {...p} />}
      {name === 'meds' && (<><Rect x={3} y={8.5} width={18} height={7} rx={3.5} transform="rotate(-35 12 12)" {...p} /><Path d="M9.2 8.1l5.6 7.8" {...p} /></>)}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...p} />}
      {name === 'settings' && (<><Path d="M4 7h10M18 7h2M4 17h4M12 17h8" {...p} /><Circle cx={16} cy={7} r={2} {...p} /><Circle cx={10} cy={17} r={2} {...p} /></>)}
      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7.5" {...p} />}
      {name === 'bell' && (<><Path d="M6 16V11a6 6 0 1112 0v5l1.5 2h-15L6 16z" {...p} /><Path d="M10 20.5a2 2 0 004 0" {...p} /></>)}
      {name === 'chevron' && <Path d="M9 5l7 7-7 7" {...p} />}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...p} />}
      {name === 'box' && (<><Path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5v-9z" {...p} /><Path d="M3.5 7.5L12 12l8.5-4.5M12 12v9" {...p} /></>)}
    </Svg>
  );
}
