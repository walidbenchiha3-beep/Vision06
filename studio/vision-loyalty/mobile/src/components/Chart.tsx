import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop, Circle, Line } from "react-native-svg";
import { useTheme } from "@/lib/theme";

/** Courbe interactive (toucher un point affiche sa valeur). Données réelles uniquement. */
export function AreaChart({ data, height = 170, width = 320 }: { data: { label: string; value: number }[]; height?: number; width?: number }) {
  const { t } = useTheme();
  const [sel, setSel] = useState<number | null>(null);
  if (data.length < 2) return null;
  const max = Math.max(1, ...data.map((d) => d.value));
  const pad = 8;
  const x = (i: number) => pad + (i * (width - 2 * pad)) / (data.length - 1);
  const y = (v: number) => height - 22 - (v / max) * (height - 40);
  const pts = data.map((d, i) => [x(i), y(d.value)] as const);
  let line = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]; const [x1, y1] = pts[i]; const cx = (x0 + x1) / 2;
    line += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  const area = `${line} L${pts[pts.length - 1][0]},${height - 22} L${pts[0][0]},${height - 22} Z`;
  const i = sel ?? data.length - 1;
  return (
    <View>
      <Text style={{ color: t.texte2, fontSize: 12, marginBottom: 4 }}>{data[i].label} · <Text style={{ color: t.texte, fontWeight: "800" }}>{data[i].value}</Text></Text>
      <View style={{ width, height }}>
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id="g" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={t.violet} stopOpacity={0.45} /><Stop offset="1" stopColor={t.violet} stopOpacity={0} /></LinearGradient>
          </Defs>
          <Line x1={0} x2={width} y1={height - 22} y2={height - 22} stroke={t.bord} />
          <Path d={area} fill="url(#g)" />
          <Path d={line} stroke={t.violetVif} strokeWidth={2.5} fill="none" />
          <Line x1={pts[i][0]} x2={pts[i][0]} y1={10} y2={height - 22} stroke={t.violetVif} strokeOpacity={0.35} strokeDasharray="3 4" />
          <Circle cx={pts[i][0]} cy={pts[i][1]} r={5} fill={t.bg} stroke={t.violetVif} strokeWidth={2.5} />
        </Svg>
        <View style={{ position: "absolute", inset: 0, flexDirection: "row" }}>
          {data.map((d, k) => <Pressable key={k} style={{ flex: 1 }} onPressIn={() => setSel(k)} accessibilityLabel={`${d.label} : ${d.value}`} />)}
        </View>
      </View>
    </View>
  );
}
