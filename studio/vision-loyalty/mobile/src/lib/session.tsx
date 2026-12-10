import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Api, Session } from "./types";
import { DemoApi } from "./demoApi";
import { backendConfigured } from "./config";
import { has, type Feature } from "./plans";

const kv = { get: (k: string) => AsyncStorage.getItem(k), set: (k: string, v: string) => AsyncStorage.setItem(k, v), remove: (k: string) => AsyncStorage.removeItem(k) };
const demoApi = new DemoApi(kv);
let prodApi: Api | null = null;
const getProd = (): Api => {
  if (!prodApi) {
    // chargé à la demande : la démo fonctionne même sans configuration serveur
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- import paresseux : la démo ne charge pas supabase-js
    const { SupabaseApi } = require("./supabaseApi") as typeof import("./supabaseApi");
    prodApi = new SupabaseApi();
  }
  return prodApi as Api;
};

interface Ctx {
  api: Api; session: Session | null; ready: boolean; mode: "demo" | "prod";
  refresh: (a?: Api) => Promise<Session | null>; toProd: () => Api; enterDemo: () => Promise<void>; leave: () => Promise<void>; can: (f: Feature) => boolean;
}
const SessionCtx = createContext<Ctx | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<"demo" | "prod">("demo");
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const api = mode === "demo" ? demoApi : getProd();

  const refresh = useCallback(async (a?: Api) => {
    const s = await (a ?? api).session().catch(() => null);
    setSession(s);
    return s;
  }, [api]);

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem("vl-mode");
      const m = saved === "prod" && backendConfigured() ? "prod" : "demo";
      setMode(m);
      const s = await (m === "demo" ? demoApi : getProd()).session().catch(() => null);
      setSession(s);
      setReady(true);
    })();
  }, []);

  const value = useMemo<Ctx>(() => ({
    api, session, ready, mode, refresh,
    toProd: () => { setMode("prod"); AsyncStorage.setItem("vl-mode", "prod"); return getProd(); },
    enterDemo: async () => { setMode("demo"); await AsyncStorage.setItem("vl-mode", "demo"); await demoApi.signIn(); setSession(await demoApi.session()); },
    leave: async () => { await api.signOut(); setSession(null); if (backendConfigured()) { setMode("prod"); await AsyncStorage.setItem("vl-mode", "prod"); } },
    can: (f) => has(session?.sub && ["active", "trialing", "grace"].includes(session.sub.status) ? session.sub.plan : null, f),
  }), [api, session, ready, mode, refresh]);

  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}

export function useSession() {
  const c = useContext(SessionCtx);
  if (!c) throw new Error("SessionProvider manquant");
  return c;
}
export const switchToProd = async () => AsyncStorage.setItem("vl-mode", "prod");
