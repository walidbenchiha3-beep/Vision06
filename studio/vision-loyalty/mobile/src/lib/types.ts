import type { PlanCode } from "./plans.ts";

export type Role = "owner" | "manager" | "cashier";
export type SubStatus = "none" | "trialing" | "active" | "grace" | "past_due" | "canceled" | "expired";
export type ProgramType = "points" | "stamps" | "amount";
export type TxKind = "earn" | "redeem" | "adjust" | "bonus" | "referral";

export interface Merchant { id: string; name: string; slug: string; category: string; is_demo: boolean; status: string }
export interface Subscription { plan: PlanCode | null; status: SubStatus; store: string | null; current_period_end: string | null; trial_used: boolean }
export interface Program {
  id: string; merchant_id: string; type: ProgramType; threshold: number; points_per_euro: number; reward_label: string; earn_rule: string;
  terms: string; business_name: string; address: string; contact: string; hours: string; color_bg: string; color_fg: string; color_accent: string;
  logo_path: string | null; background_path: string | null; enrollment_code: string; max_earn_per_scan: number; scan_cooldown_seconds: number;
}
export interface Customer {
  id: string; first_name: string; last_name: string; email: string | null; phone: string | null; birthday: string | null;
  vip: boolean; tags: string[]; created_at: string; last_visit_at: string | null; marketing_consent: boolean;
  card?: { id: string; balance: number; lifetime_points: number; rewards_redeemed: number; serial: string; scan_code: string; status: string };
}
export interface Transaction {
  id: string; card_id: string; kind: TxKind; delta: number; balance_after: number; reason: string | null; created_at: string;
  customer_name?: string; staff_label?: string;
}
export interface Reward { id: string; label: string; cost: number; vip_only: boolean; active: boolean }
export interface Promotion { id: string; title: string; body: string; multiplier: number; starts_at: string; ends_at: string; active: boolean }
export interface Campaign { id: string; name: string; kind: string; message: string; automated: boolean; status: string; created_at: string }
export interface StaffMember { user_id: string; role: Role; active: boolean; label: string }
export interface Location { id: string; name: string; address: string; phone: string; hours: string }
export interface NotificationItem { id: string; title: string; body: string; status: string; created_at: string }
export interface ScannedCard {
  card_id: string; customer_id: string; first_name: string; last_name: string; vip: boolean; balance: number; threshold: number;
  reward_label: string; program_type: ProgramType; status: string; lifetime_points: number; rewards_redeemed: number;
}
export interface Stats {
  customers: number; new_customers: number; active_customers: number; points_distributed: number; rewards_redeemed: number; visits: number;
  retention_rate: number | null; visit_frequency: number | null; daily: { day: string; visits: number; new: number }[]; empty: boolean;
}
export interface OpResult { transaction_id: string; balance: number; delta?: number; replayed: boolean; reward_available?: boolean }

export interface Session { userId: string; email: string; merchant: Merchant | null; role: Role | null; sub: Subscription | null; demo: boolean }

/** Contrat commun aux deux implémentations : Supabase (production) et démonstration locale. */
export interface Api {
  readonly demo: boolean;
  signIn(email: string, password: string): Promise<void>;
  signUp(email: string, password: string, fullName: string): Promise<{ needsConfirmation: boolean }>;
  resetPassword(email: string): Promise<void>;
  signOut(): Promise<void>;
  session(): Promise<Session | null>;
  createMerchant(name: string, category: string): Promise<void>;
  program(): Promise<Program>;
  saveProgram(patch: Partial<Program>): Promise<Program>;
  uploadImage(kind: "logo" | "background", uri: string): Promise<string>;
  stats(days: number): Promise<Stats>;
  customers(query?: string): Promise<Customer[]>;
  customer(id: string): Promise<Customer>;
  setVip(customerId: string, vip: boolean): Promise<void>;
  transactions(opts?: { cardId?: string; limit?: number }): Promise<Transaction[]>;
  lookup(scanCode: string): Promise<ScannedCard>;
  operate(cardId: string, kind: "earn" | "redeem" | "adjust", points: number | null, key: string, opts?: { reason?: string; rewardId?: string; force?: boolean }): Promise<OpResult>;
  rewards(): Promise<Reward[]>;
  saveReward(r: Partial<Reward>): Promise<void>;
  deleteReward(id: string): Promise<void>;
  promotions(): Promise<Promotion[]>;
  savePromotion(p: Partial<Promotion>): Promise<void>;
  campaigns(): Promise<Campaign[]>;
  saveCampaign(c: Partial<Campaign>): Promise<void>;
  notifications(): Promise<NotificationItem[]>;
  staff(): Promise<StaffMember[]>;
  invite(email: string, role: Role): Promise<string>;
  removeStaff(userId: string): Promise<void>;
  locations(): Promise<Location[]>;
  saveLocation(l: Partial<Location>): Promise<void>;
  redeemPromo(code: string): Promise<string>;
  setDemoPlan?(plan: "starter" | "pro" | "elite"): Promise<void>;
  exportCsv(): Promise<string>;
  support(subject: string, body: string): Promise<void>;
  deleteAccount(): Promise<void>;
  askAssistant(prompt: string): Promise<{ answer: string; remaining: number }>;
  resetDemo?(): Promise<void>;
}
