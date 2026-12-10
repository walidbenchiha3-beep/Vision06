import { Text } from "react-native";
import { Screen } from "@/components/ui";
import { TERMS } from "@/lib/legal";
import { useTheme } from "@/lib/theme";

export default function Page() {
  const { t } = useTheme();
  return (
    <Screen back title="Conditions générales" subtitle="Version 1.0 · décembre 2026">
      {TERMS.map((s) => (
        <Text key={s.h} style={{ marginBottom: 16 }}>
          <Text style={{ color: t.texte, fontWeight: "700", fontSize: 16 }}>{s.h}{"\n"}</Text>
          <Text style={{ color: t.texte2, lineHeight: 21 }}>{s.p}</Text>
        </Text>
      ))}
    </Screen>
  );
}
