import { Platform } from "react-native";
import Purchases, { LOG_LEVEL, type PurchasesPackage } from "react-native-purchases";
import { CONFIG } from "./config";
import type { PlanCode } from "./plans";

/**
 * Abonnements via RevenueCat → StoreKit (iOS) et Google Play Billing (Android).
 * L'identifiant RevenueCat de l'acheteur = l'id du commerce : le webhook serveur met à jour `subscriptions`.
 * Entitlements attendus dans RevenueCat : "starter", "pro", "elite". Offre d'essai 7 jours configurée dans les stores.
 */
let configured = false;
export const purchasesAvailable = () =>
  Platform.OS !== "web" && !!(Platform.OS === "ios" ? CONFIG.revenueCatIos : CONFIG.revenueCatAndroid);

export async function initPurchases(merchantId: string) {
  if (!purchasesAvailable()) return false;
  if (!configured) {
    Purchases.setLogLevel(LOG_LEVEL.WARN);
    Purchases.configure({ apiKey: Platform.OS === "ios" ? CONFIG.revenueCatIos : CONFIG.revenueCatAndroid, appUserID: merchantId });
    configured = true;
  } else {
    await Purchases.logIn(merchantId);
  }
  return true;
}

export async function packages(): Promise<Partial<Record<PlanCode, PurchasesPackage>>> {
  const o = await Purchases.getOfferings();
  const out: Partial<Record<PlanCode, PurchasesPackage>> = {};
  for (const p of o.current?.availablePackages ?? []) {
    const id = p.product.identifier.toLowerCase();
    (["starter", "pro", "elite"] as PlanCode[]).forEach((c) => { if (id.includes(c)) out[c] = p; });
  }
  return out;
}

export async function buy(pkg: PurchasesPackage) {
  const r = await Purchases.purchasePackage(pkg);
  return Object.keys(r.customerInfo.entitlements.active);
}
export async function restore() {
  const info = await Purchases.restorePurchases();
  return Object.keys(info.entitlements.active);
}
export async function manageUrl() {
  const info = await Purchases.getCustomerInfo();
  return info.managementURL;
}
