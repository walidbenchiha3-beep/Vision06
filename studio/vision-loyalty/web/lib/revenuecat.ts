/** Traduction d'un événement webhook RevenueCat en état d'abonnement Vision Loyalty. */
export type Plan = "starter" | "pro" | "elite";
export type Status = "trialing" | "active" | "grace" | "past_due" | "canceled" | "expired";

export interface RcEvent {
  id: string; type: string; app_user_id: string; product_id?: string; new_product_id?: string; period_type?: string;
  expiration_at_ms?: number | null; store?: string; environment?: string;
}

export const planFromProduct = (id?: string): Plan | null => {
  const p = (id ?? "").toLowerCase();
  return p.includes("elite") ? "elite" : p.includes("pro") ? "pro" : p.includes("starter") ? "starter" : null;
};

export function mapEvent(e: RcEvent): { plan: Plan | null; status: Status; store: string | null; periodEnd: string | null; trial: boolean } | null {
  const trial = e.period_type === "TRIAL";
  const store = e.store === "APP_STORE" ? "app_store" : e.store === "PLAY_STORE" ? "play_store" : null;
  const periodEnd = e.expiration_at_ms ? new Date(e.expiration_at_ms).toISOString() : null;
  const plan = planFromProduct(e.type === "PRODUCT_CHANGE" ? e.new_product_id ?? e.product_id : e.product_id);
  const live: Status = trial ? "trialing" : "active";
  switch (e.type) {
    case "INITIAL_PURCHASE": case "RENEWAL": case "UNCANCELLATION": case "PRODUCT_CHANGE": case "SUBSCRIPTION_EXTENDED": case "TEMPORARY_ENTITLEMENT_GRANT":
      return { plan, status: live, store, periodEnd, trial };
    case "CANCELLATION": // accès conservé jusqu'à la fin de la période payée
      return { plan, status: live, store, periodEnd, trial };
    case "BILLING_ISSUE":
      return { plan, status: "grace", store, periodEnd, trial };
    case "SUBSCRIPTION_PAUSED":
      return { plan, status: "past_due", store, periodEnd, trial };
    case "EXPIRATION":
      return { plan: null, status: "expired", store, periodEnd, trial };
    default:
      return null; // TEST, TRANSFER, NON_RENEWING_PURCHASE… : ignorés
  }
}
