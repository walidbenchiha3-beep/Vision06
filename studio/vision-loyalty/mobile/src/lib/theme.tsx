import { createContext, useContext, useMemo, useState, useEffect } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const base = {
  violet: "#8B5CFF",
  violetVif: "#A47BFF",
  violetProfond: "#5B21FF",
  cyan: "#5EE6FF",
  succes: "#34D399",
  alerte: "#FBBF24",
  danger: "#FF5C7A",
  radius: { s: 12, m: 18, l: 26, xl: 34 },
};

export const dark = {
  ...base,
  mode: "dark" as const,
  bg: "#07060B",
  bg2: "#0E0B17",
  surface: "rgba(255,255,255,0.055)",
  surfaceFort: "rgba(255,255,255,0.09)",
  bord: "rgba(255,255,255,0.10)",
  texte: "#FFFFFF",
  texte2: "rgba(255,255,255,0.68)",
  texte3: "rgba(255,255,255,0.42)",
  blur: "dark" as const,
};

export const light: Theme = {
  ...base,
  mode: "light",
  bg: "#F6F4FB",
  bg2: "#ECE8F7",
  surface: "rgba(255,255,255,0.78)",
  surfaceFort: "#FFFFFF",
  bord: "rgba(20,10,50,0.09)",
  texte: "#0B0814",
  texte2: "rgba(11,8,20,0.66)",
  texte3: "rgba(11,8,20,0.42)",
  blur: "light" as unknown as "dark",
};

export type Theme = Omit<typeof dark, "mode"> & { mode: "dark" | "light" };
export type Preference = "system" | "dark" | "light";

const Ctx = createContext<{ t: Theme; pref: Preference; setPref: (p: Preference) => void }>({ t: dark, pref: "system", setPref: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const sys = useColorScheme();
  const [pref, setPrefState] = useState<Preference>("system");
  useEffect(() => {
    AsyncStorage.getItem("vl-theme").then((v) => v && setPrefState(v as Preference));
  }, []);
  const setPref = (p: Preference) => {
    setPrefState(p);
    AsyncStorage.setItem("vl-theme", p);
  };
  const t = useMemo(() => ((pref === "system" ? sys ?? "dark" : pref) === "light" ? light : dark), [pref, sys]);
  return <Ctx.Provider value={{ t, pref, setPref }}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);

export const font = {
  display: { fontWeight: "800" as const, letterSpacing: -1 },
  titre: { fontWeight: "700" as const, letterSpacing: -0.4 },
  label: { fontWeight: "700" as const, letterSpacing: 1.6, fontSize: 11, textTransform: "uppercase" as const },
};
