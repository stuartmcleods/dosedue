import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import { colors } from '@/lib/theme';

export interface Point { x: number; y: number }

// A tiny dependency-free line chart. x is a timestamp, y any number.
export function LineChart({
  points, height = 170, color = colors.primary, markerX, goalY, dots = true, formatY = (v: number) => v.toFixed(0), minY, labels,
}: {
  points: Point[]; height?: number; color?: string; markerX?: number; goalY?: number; dots?: boolean;
  formatY?: (v: number) => string; minY?: number; labels?: [string, string];
}) {
  const [w, setW] = useState(0);
  const padL = 40, padR = 8, padT = 10, padB = 22;
  if (points.length < 2) {
    return <View style={{ height, justifyContent: 'center', alignItems: 'center' }}><Text style={{ color: colors.inkFaint }}>Add a few entries to see a chart</Text></View>;
  }
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y).concat(goalY !== undefined ? [goalY] : []);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  let y0 = minY ?? Math.min(...ys), y1 = Math.max(...ys);
  if (y1 - y0 < 1) { y1 += 0.5; y0 -= 0.5; }
  const span = y1 - y0; y0 -= span * 0.08; y1 += span * 0.08;
  if (minY !== undefined) y0 = Math.max(minY, y0);
  const iw = Math.max(1, w - padL - padR), ih = height - padT - padB;
  const sx = (x: number) => padL + ((x - x0) / (x1 - x0 || 1)) * iw;
  const sy = (y: number) => padT + (1 - (y - y0) / (y1 - y0)) * ih;
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
  const area = `${d} L${sx(x1)},${padT + ih} L${sx(x0)},${padT + ih} Z`;
  const ticks = [y0 + (y1 - y0) * 0.15, y0 + (y1 - y0) * 0.5, y0 + (y1 - y0) * 0.85];
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height }}>
      {w > 0 && (
        <Svg width={w} height={height}>
          <Defs>
            <LinearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity={0.22} />
              <Stop offset="1" stopColor={color} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          {ticks.map((t, i) => (
            <Line key={i} x1={padL} x2={w - padR} y1={sy(t)} y2={sy(t)} stroke={colors.line} strokeWidth={1} />
          ))}
          {goalY !== undefined && (
            <Line x1={padL} x2={w - padR} y1={sy(goalY)} y2={sy(goalY)} stroke={colors.amber} strokeWidth={1.5} strokeDasharray="5,4" />
          )}
          <Path d={area} fill="url(#fill)" />
          <Path d={d} stroke={color} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
          {dots && points.map((p, i) => <Circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={3} fill="#fff" stroke={color} strokeWidth={2} />)}
          {markerX !== undefined && markerX >= x0 && markerX <= x1 && (
            <Line x1={sx(markerX)} x2={sx(markerX)} y1={padT} y2={padT + ih} stroke={colors.ink} strokeWidth={1} strokeDasharray="3,3" />
          )}
        </Svg>
      )}
      {w > 0 && ticks.map((t, i) => (
        <Text key={i} style={{ position: 'absolute', left: 0, width: padL - 6, textAlign: 'right', top: sy(t) - 8, fontSize: 11, color: colors.inkFaint }}>{formatY(t)}</Text>
      ))}
      {labels && (
        <View style={{ position: 'absolute', bottom: 0, left: padL, right: padR, flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 11, color: colors.inkFaint }}>{labels[0]}</Text>
          <Text style={{ fontSize: 11, color: colors.inkFaint }}>{labels[1]}</Text>
        </View>
      )}
    </View>
  );
}
