import { Image, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming, Easing } from "react-native-reanimated";
import { useEffect } from "react";
import type { Program } from "@/lib/types";

/** Carte de fidélité interactive en 3D : inclinaison au doigt, reflet dynamique, respiration lente. */
export function LoyaltyCard({ p, balance = 0, name = "Prénom Nom", width = 340, branding = true }: { p: Pick<Program, "business_name" | "color_bg" | "color_fg" | "color_accent" | "threshold" | "reward_label" | "type" | "logo_path" | "background_path">; balance?: number; name?: string; width?: number; branding?: boolean }) {
  const rx = useSharedValue(0);
  const ry = useSharedValue(0);
  const idle = useSharedValue(0);
  const h = width * 0.63;
  useEffect(() => {
    idle.value = withRepeat(withTiming(1, { duration: 5200, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [idle]);

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      ry.value = Math.max(-18, Math.min(18, e.translationX / 8));
      rx.value = Math.max(-14, Math.min(14, -e.translationY / 8));
    })
    .onEnd(() => {
      rx.value = withSpring(0, { damping: 12 });
      ry.value = withSpring(0, { damping: 12 });
    });

  const card = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateX: `${rx.value + interpolate(idle.value, [0, 1], [-2, 2])}deg` }, { rotateY: `${ry.value + interpolate(idle.value, [0, 1], [3, -3])}deg` }],
  }));
  const shine = useAnimatedStyle(() => ({
    opacity: 0.18 + Math.abs(ry.value) / 60,
    transform: [{ translateX: interpolate(ry.value, [-18, 18], [-width * 0.6, width * 0.6]) }, { rotate: "20deg" }],
  }));

  const total = p.type === "stamps" ? Math.min(p.threshold, 12) : 0;
  const pct = Math.min(1, balance / p.threshold);
  const unit = p.type === "stamps" ? "tampons" : p.type === "amount" ? "pts" : "points";

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[{ width, height: h, alignSelf: "center" }, card]} accessibilityLabel={`Carte de fidélité ${p.business_name}, ${balance} sur ${p.threshold}`}>
        <View style={[st.card, { backgroundColor: p.color_bg, shadowColor: p.color_accent }]}>
          {p.background_path ? <Image source={{ uri: p.background_path }} style={[StyleSheet.absoluteFill, { opacity: 0.45 }]} /> : null}
          <LinearGradient colors={[p.color_accent + "55", "transparent", p.color_accent + "22"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <Animated.View style={[st.shine, { height: h * 2 }, shine]} pointerEvents="none">
            <LinearGradient colors={["transparent", "rgba(255,255,255,0.7)", "transparent"]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
          </Animated.View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            {p.logo_path ? <Image source={{ uri: p.logo_path }} style={st.logo} /> : (
              <View style={[st.logo, { backgroundColor: p.color_accent, alignItems: "center", justifyContent: "center" }]}><Text style={{ color: p.color_bg, fontWeight: "900", fontSize: 16 }}>{p.business_name.slice(0, 1).toUpperCase()}</Text></View>
            )}
            <Text style={{ color: p.color_fg, fontWeight: "800", fontSize: width * 0.055, flex: 1, letterSpacing: -0.3 }} numberOfLines={1}>{p.business_name}</Text>
          </View>
          <View style={{ flex: 1, justifyContent: "center" }}>
            {p.type === "stamps" ? (
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                {Array.from({ length: total }).map((_, i) => (
                  <View key={i} style={[st.stamp, { width: width * 0.075, height: width * 0.075, borderColor: p.color_accent, backgroundColor: i < balance ? p.color_accent : "transparent" }]} />
                ))}
              </View>
            ) : (
              <>
                <Text style={{ color: p.color_fg, fontSize: width * 0.13, fontWeight: "900", letterSpacing: -2 }}>{balance}<Text style={{ fontSize: width * 0.05, opacity: 0.7, letterSpacing: 0, fontWeight: "700" }}>  / {p.threshold} {unit}</Text></Text>
                <View style={[st.bar, { backgroundColor: p.color_fg + "22" }]}><View style={{ width: `${pct * 100}%`, height: "100%", borderRadius: 4, backgroundColor: p.color_accent }} /></View>
              </>
            )}
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: p.color_fg, opacity: 0.6, fontSize: 10, letterSpacing: 1.2, fontWeight: "700" }}>RÉCOMPENSE</Text>
              <Text style={{ color: p.color_fg, fontWeight: "700", fontSize: 13 }} numberOfLines={1}>{p.reward_label}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ color: p.color_fg, fontWeight: "700", fontSize: 12 }} numberOfLines={1}>{name}</Text>
              {branding && <Text style={{ color: p.color_fg, opacity: 0.45, fontSize: 9, marginTop: 2, letterSpacing: 0.8 }}>VISION LOYALTY</Text>}
            </View>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const st = StyleSheet.create({
  card: { flex: 1, borderRadius: 24, padding: 20, overflow: "hidden", shadowOpacity: 0.5, shadowRadius: 30, shadowOffset: { width: 0, height: 18 }, elevation: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)" },
  shine: { position: "absolute", top: "-50%", left: "35%", width: 70 },
  logo: { width: 36, height: 36, borderRadius: 11 },
  stamp: { borderRadius: 999, borderWidth: 2 },
  bar: { height: 7, borderRadius: 4, marginTop: 8, overflow: "hidden" },
});
