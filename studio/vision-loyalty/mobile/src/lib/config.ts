/** Variables publiques (préfixe EXPO_PUBLIC_) : aucune clé secrète ici. */
export const CONFIG = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "",
  apiUrl: (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/$/, ""),
  revenueCatIos: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? "",
  revenueCatAndroid: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? "",
  supportEmail: "support@visionloyalty.app",
};
export const backendConfigured = () => !!(CONFIG.supabaseUrl && CONFIG.supabaseAnonKey && CONFIG.apiUrl);
