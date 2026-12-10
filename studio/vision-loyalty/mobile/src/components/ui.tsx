import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle, type StyleProp } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, FadeInDown } from "react-native-reanimated";
import { router } from "expo-router";
import { font, useTheme } from "@/lib/theme";
import { useSession } from "@/lib/session";
import { minPlanFor, FEATURE_LABEL, type Feature } from "@/lib/plans";
import { Icon, type IconName } from "./Icon";

export const tap = () => Haptics.selectionAsync().catch(() => {});

/** Fond d'écran : noir profond, halos violets maîtrisés. */
export function Backdrop() {
  const { t } = useTheme();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: t.bg }]} />
      <LinearGradient colors={[t.mode === "dark" ? "rgba(139,92,255,0.22)" : "rgba(139,92,255,0.16)", "transparent"]} style={{ position: "absolute", top: -120, left: -80, width: 420, height: 420, borderRadius: 210 }} start={{ x: 0.3, y: 0.3 }} end={{ x: 1, y: 1 }} />
      <LinearGradient colors={["transparent", t.mode === "dark" ? "rgba(94,230,255,0.08)" : "rgba(91,33,255,0.06)"]} style={{ position: "absolute", bottom: -160, right: -120, width: 460, height: 460, borderRadius: 230 }} />
    </View>
  );
}

export function Screen({ children, title, subtitle, back, right, scroll = true, padded = true }: { children: React.ReactNode; title?: string; subtitle?: string; back?: boolean; right?: React.ReactNode; scroll?: boolean; padded?: boolean }) {
  const { t } = useTheme();
  const ins = useSafeAreaInsets();
  const { session } = useSession();
  const head = (title || back) && (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 18 }}>
      {back && (
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)"))} hitSlop={12} accessibilityLabel="Retour" style={[s.round, { backgroundColor: t.surface, borderColor: t.bord }]}>
          <Icon name="chevron-left" size={20} color={t.texte} />
        </Pressable>
      )}
      <View style={{ flex: 1 }}>
        {title && <Text style={[font.titre, { color: t.texte, fontSize: back ? 22 : 30 }]} accessibilityRole="header">{title}</Text>}
        {subtitle && <Text style={{ color: t.texte2, marginTop: 2, fontSize: 14 }}>{subtitle}</Text>}
      </View>
      {right}
    </View>
  );
  const banner = session?.demo && (
    <View style={[s.demo, { borderColor: "rgba(255,176,32,0.35)" }]}>
      <Text style={{ color: "#FFB020", fontSize: 11, fontWeight: "700", letterSpacing: 0.4 }}>MODE DÉMONSTRATION · données fictives, aucun paiement</Text>
    </View>
  );
  const body = (
    <View style={{ paddingHorizontal: padded ? 20 : 0, paddingTop: ins.top + 10, paddingBottom: ins.bottom + 120, maxWidth: 820, width: "100%", alignSelf: "center" }}>
      {banner}
      {head}
      {children}
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      <Backdrop />
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{body}</ScrollView> : body}
    </View>
  );
}

export function Glass({ children, style, strong, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; strong?: boolean; onPress?: () => void }) {
  const { t } = useTheme();
  const scale = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const inner = (
    <View style={[s.glass, { borderColor: t.bord, backgroundColor: strong ? t.surfaceFort : t.surface }, style]}>
      <BlurView intensity={t.mode === "dark" ? 24 : 40} tint={t.mode === "dark" ? "dark" : "light"} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
  if (!onPress) return inner;
  return (
    <Animated.View style={a}>
      <Pressable onPress={() => { tap(); onPress(); }} onPressIn={() => scale.set(withSpring(0.97))} onPressOut={() => scale.set(withSpring(1))} accessibilityRole="button">
        {inner}
      </Pressable>
    </Animated.View>
  );
}

export function Btn({ label, onPress, variant = "primary", loading, disabled, icon, style }: { label: string; onPress: () => void; variant?: "primary" | "ghost" | "danger" | "soft"; loading?: boolean; disabled?: boolean; icon?: IconName; style?: StyleProp<ViewStyle> }) {
  const { t } = useTheme();
  const scale = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const off = disabled || loading;
  const color = variant === "primary" ? "#fff" : variant === "danger" ? t.danger : t.texte;
  const content = (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}>
      {loading ? <ActivityIndicator color={color} /> : icon ? <Icon name={icon} size={18} color={color} /> : null}
      <Text style={{ color, fontWeight: "700", fontSize: 16 }}>{label}</Text>
    </View>
  );
  return (
    <Animated.View style={[a, { opacity: off ? 0.5 : 1 }, style]}>
      <Pressable disabled={off} accessibilityRole="button" accessibilityLabel={label} onPress={() => { tap(); onPress(); }}
        onPressIn={() => scale.set(withSpring(0.96, { damping: 15 }))} onPressOut={() => scale.set(withSpring(1))}>
        {variant === "primary" ? (
          <LinearGradient colors={[t.violetVif, t.violetProfond]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.btn, { shadowColor: t.violet }]}>{content}</LinearGradient>
        ) : (
          <View style={[s.btn, { backgroundColor: variant === "soft" ? "rgba(139,92,255,0.14)" : "transparent", borderWidth: 1, borderColor: variant === "danger" ? "rgba(255,92,122,0.4)" : t.bord }]}>{content}</View>
        )}
      </Pressable>
    </Animated.View>
  );
}

export function Field({ label, error, ...p }: TextInputProps & { label: string; error?: string }) {
  const { t } = useTheme();
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ color: t.texte2, fontSize: 13, fontWeight: "600", marginBottom: 6 }}>{label}</Text>
      <TextInput placeholderTextColor={t.texte3} accessibilityLabel={label} {...p}
        style={[s.input, { color: t.texte, backgroundColor: t.surface, borderColor: error ? t.danger : t.bord }, p.multiline && { minHeight: 90, textAlignVertical: "top", paddingTop: 14 }, p.style]} />
      {!!error && <Text style={{ color: t.danger, fontSize: 12, marginTop: 4 }}>{error}</Text>}
    </View>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  const { t } = useTheme();
  return <Text style={[font.label, { color: t.violetVif, marginBottom: 10, marginTop: 6 }]}>{children}</Text>;
}

export function Row({ icon, label, value, onPress, danger, locked }: { icon: IconName; label: string; value?: string; onPress?: () => void; danger?: boolean; locked?: boolean }) {
  const { t } = useTheme();
  return (
    <Pressable onPress={() => { tap(); onPress?.(); }} accessibilityRole="button" style={({ pressed }) => [s.row, { borderColor: t.bord, opacity: pressed ? 0.6 : 1 }]}>
      <View style={[s.rowIcon, { backgroundColor: danger ? "rgba(255,92,122,0.12)" : "rgba(139,92,255,0.14)" }]}><Icon name={icon} size={18} color={danger ? t.danger : t.violetVif} /></View>
      <Text style={{ flex: 1, color: danger ? t.danger : t.texte, fontSize: 16, fontWeight: "600" }}>{label}</Text>
      {locked && <Icon name="lock" size={15} color={t.texte3} />}
      {!!value && <Text style={{ color: t.texte3, marginRight: 4 }}>{value}</Text>}
      <Icon name="chevron-right" size={18} color={t.texte3} />
    </Pressable>
  );
}

export function Stat({ label, value, hint, icon, delay = 0 }: { label: string; value: string; hint?: string; icon: IconName; delay?: number }) {
  const { t } = useTheme();
  return (
    <Animated.View entering={FadeInDown.delay(delay).springify().damping(18)} style={{ flexBasis: "47%", flexGrow: 1 }}>
      <Glass style={{ padding: 16 }}>
        <Icon name={icon} size={18} color={t.violetVif} />
        <Text style={[font.display, { color: t.texte, fontSize: 28, marginTop: 10 }]} adjustsFontSizeToFit numberOfLines={1}>{value}</Text>
        <Text style={{ color: t.texte2, fontSize: 13, marginTop: 2 }}>{label}</Text>
        {!!hint && <Text style={{ color: t.texte3, fontSize: 11, marginTop: 4 }}>{hint}</Text>}
      </Glass>
    </Animated.View>
  );
}

/** Verrou d'offre : l'interface l'affiche, le serveur l'applique réellement (RLS + RPC). */
export function Gate({ feature, children }: { feature: Feature; children: React.ReactNode }) {
  const { can } = useSession();
  const { t } = useTheme();
  if (can(feature)) return <>{children}</>;
  const p = minPlanFor(feature);
  return (
    <Glass style={{ padding: 22, alignItems: "center" }}>
      <View style={[s.rowIcon, { width: 52, height: 52, borderRadius: 18, backgroundColor: "rgba(139,92,255,0.16)" }]}><Icon name="lock" size={24} color={t.violetVif} /></View>
      <Text style={[font.titre, { color: t.texte, fontSize: 18, marginTop: 12, textAlign: "center" }]}>{FEATURE_LABEL[feature]}</Text>
      <Text style={{ color: t.texte2, textAlign: "center", marginTop: 6, marginBottom: 16 }}>Disponible à partir de l'offre {p.name} ({p.price}/mois).</Text>
      <Btn label={`Passer à ${p.name}`} onPress={() => router.push("/plans")} />
    </Glass>
  );
}

export function Empty({ icon, title, text, action }: { icon: IconName; title: string; text: string; action?: React.ReactNode }) {
  const { t } = useTheme();
  return (
    <Glass style={{ padding: 26, alignItems: "center" }}>
      <Icon name={icon} size={30} color={t.violetVif} />
      <Text style={[font.titre, { color: t.texte, fontSize: 18, marginTop: 12 }]}>{title}</Text>
      <Text style={{ color: t.texte2, textAlign: "center", marginTop: 6 }}>{text}</Text>
      {action && <View style={{ marginTop: 16, alignSelf: "stretch" }}>{action}</View>}
    </Glass>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const { t } = useTheme();
  return (
    <View style={[s.seg, { backgroundColor: t.surface, borderColor: t.bord }]} accessibilityRole="tablist">
      {options.map((o) => (
        <Pressable key={o.value} onPress={() => { tap(); onChange(o.value); }} accessibilityRole="tab" accessibilityState={{ selected: value === o.value }}
          style={[s.segItem, value === o.value && { backgroundColor: t.violet }]}>
          <Text style={{ color: value === o.value ? "#fff" : t.texte2, fontWeight: "700", fontSize: 13 }}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Notice({ text, tone = "info" }: { text: string; tone?: "info" | "error" | "success" }) {
  const { t } = useTheme();
  const c = tone === "error" ? t.danger : tone === "success" ? t.succes : t.violetVif;
  return <View style={{ borderRadius: 14, padding: 12, borderWidth: 1, borderColor: c + "55", backgroundColor: c + "18", marginBottom: 14 }}><Text style={{ color: c, fontWeight: "600" }} accessibilityLiveRegion="polite">{text}</Text></View>;
}

const s = StyleSheet.create({
  glass: { borderRadius: 24, borderWidth: 1, overflow: "hidden" },
  btn: { minHeight: 54, borderRadius: 18, paddingHorizontal: 22, justifyContent: "center", shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  input: { minHeight: 52, borderRadius: 16, borderWidth: 1, paddingHorizontal: 16, fontSize: 16 },
  round: { width: 42, height: 42, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  rowIcon: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  seg: { flexDirection: "row", borderRadius: 16, borderWidth: 1, padding: 4, marginBottom: 16 },
  segItem: { flex: 1, minHeight: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  demo: { borderWidth: 1, borderRadius: 12, paddingVertical: 6, paddingHorizontal: 10, marginBottom: 12, alignSelf: "flex-start", backgroundColor: "rgba(255,176,32,0.08)" },
});
