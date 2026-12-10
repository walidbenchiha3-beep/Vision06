import { useEffect } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from "react-native-reanimated";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Backdrop } from "@/components/ui";
import { useSession } from "@/lib/session";
import { useTheme } from "@/lib/theme";

/** Splash animé : anneau qui se dessine, logotype qui se révèle, puis aiguillage selon la session. */
export default function Splash() {
  const { t } = useTheme();
  const { ready, session } = useSession();
  const ring = useSharedValue(0);
  const word = useSharedValue(0);
  const glow = useSharedValue(0.4);

  useEffect(() => {
    ring.value = withSpring(1, { damping: 11, stiffness: 90 });
    word.value = withDelay(350, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
    glow.value = withSequence(withTiming(1, { duration: 900 }), withTiming(0.6, { duration: 900 }));
  }, [ring, word, glow]);

  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(async () => {
      const seen = await AsyncStorage.getItem("vl-onboarded");
      if (!session) router.replace(seen ? "/login" : "/onboarding");
      else if (!session.merchant) router.replace("/setup");
      else if (!session.sub || !["active", "trialing", "grace"].includes(session.sub.status)) router.replace("/plans");
      else router.replace("/(tabs)");
    }, 1500);
    return () => clearTimeout(id);
  }, [ready, session]);

  const ringS = useAnimatedStyle(() => ({ transform: [{ scale: 0.4 + ring.value * 0.6 }, { rotate: `${(1 - ring.value) * -120}deg` }], opacity: ring.value }));
  const wordS = useAnimatedStyle(() => ({ opacity: word.value, transform: [{ translateY: (1 - word.value) * 16 }] }));
  const glowS = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Backdrop />
      <Animated.View style={[{ position: "absolute", width: 300, height: 300, borderRadius: 150, backgroundColor: "rgba(139,92,255,0.25)" }, glowS]} />
      <Animated.View style={[{ width: 112, height: 112, borderRadius: 34, overflow: "hidden" }, ringS]}>
        <LinearGradient colors={[t.violetVif, t.violetProfond]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: "#fff", fontSize: 56, fontWeight: "900", letterSpacing: -4 }}>V</Text>
        </LinearGradient>
      </Animated.View>
      <Animated.View style={[{ alignItems: "center", marginTop: 26 }, wordS]}>
        <Text style={{ color: t.texte, fontSize: 30, fontWeight: "800", letterSpacing: 6 }}>VISION</Text>
        <Text style={{ color: t.violetVif, fontSize: 13, fontWeight: "700", letterSpacing: 9, marginTop: 4 }}>LOYALTY</Text>
      </Animated.View>
    </View>
  );
}
