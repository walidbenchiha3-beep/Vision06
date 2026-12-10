import "react-native-url-polyfill/auto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import type { Api, Customer, Location, NotificationItem, Program, Promotion, Reward, Role, Session, Campaign } from "./types";
import { CONFIG } from "./config";

/** Implémentation de production : Supabase (Auth + PostgreSQL + RLS + Storage) et serveur web Vision Loyalty. */
export class SupabaseApi implements Api {
  readonly demo = false;
  readonly sb: SupabaseClient;
  private merchantId: string | null = null;

  constructor() {
    this.sb = createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {
      auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: Platform.OS === "web" },
    });
  }

  private m() {
    if (!this.merchantId) throw new Error("NON_AUTHENTIFIE");
    return this.merchantId;
  }
  private static ok<D>(r: { data: D; error: unknown }): NonNullable<D> {
    if (r.error) throw new Error((r.error as { message?: string }).message ?? "ERREUR");
    return r.data as NonNullable<D>;
  }
  private async server(path: string, body: unknown) {
    const { data } = await this.sb.auth.getSession();
    const res = await fetch(`${CONFIG.apiUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token ?? ""}` },
      body: JSON.stringify(body),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(j.error ?? `HTTP ${res.status}`);
    return j;
  }

  async signIn(email: string, password: string) { const { error } = await this.sb.auth.signInWithPassword({ email, password }); if (error) throw new Error(error.message); }
  async signUp(email: string, password: string, fullName: string) {
    const d = SupabaseApi.ok(await this.sb.auth.signUp({ email, password, options: { data: { full_name: fullName }, emailRedirectTo: `${CONFIG.apiUrl}/auth/confirm` } }));
    return { needsConfirmation: !d.session };
  }
  async resetPassword(email: string) { SupabaseApi.ok(await this.sb.auth.resetPasswordForEmail(email, { redirectTo: `${CONFIG.apiUrl}/auth/reset` })); }
  async signOut() { await this.sb.auth.signOut(); this.merchantId = null; }

  async session(): Promise<Session | null> {
    const { data } = await this.sb.auth.getSession();
    const u = data.session?.user;
    if (!u) return null;
    const staff = SupabaseApi.ok(await this.sb.from("staff").select("role, merchant:merchants(id,name,slug,category,is_demo,status)").eq("user_id", u.id).eq("active", true).limit(1));
    const row = staff[0] as unknown as { role: Role; merchant: Session["merchant"] } | undefined;
    this.merchantId = row?.merchant?.id ?? null;
    let sub: Session["sub"] = null;
    if (this.merchantId) {
      sub = SupabaseApi.ok(await this.sb.from("subscriptions").select("plan,status,store,current_period_end,trial_used").eq("merchant_id", this.merchantId).maybeSingle());
    }
    return { userId: u.id, email: u.email ?? "", merchant: row?.merchant ?? null, role: row?.role ?? null, sub, demo: false };
  }

  async createMerchant(name: string, category: string) {
    const slug = `${name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40)}-${Math.random().toString(36).slice(2, 6)}`;
    this.merchantId = SupabaseApi.ok(await this.sb.rpc("create_merchant", { p_name: name, p_category: category, p_slug: slug.length >= 3 ? slug : `commerce-${slug}` }));
  }

  async program() { return SupabaseApi.ok(await this.sb.from("programs").select("*").eq("merchant_id", this.m()).single()) as Program; }
  async saveProgram(patch: Partial<Program>) {
    const { id: _i, merchant_id: _m, enrollment_code: _e, ...safe } = patch;
    return SupabaseApi.ok(await this.sb.from("programs").update(safe).eq("merchant_id", this.m()).select("*").single()) as Program;
  }
  async uploadImage(kind: "logo" | "background", uri: string) {
    const blob = await (await fetch(uri)).blob();
    const ext = blob.type.includes("png") ? "png" : "jpg";
    const path = `${this.m()}/${kind}-${Date.now()}.${ext}`;
    SupabaseApi.ok(await this.sb.storage.from("branding").upload(path, blob, { contentType: blob.type || "image/jpeg", upsert: false }));
    return this.sb.storage.from("branding").getPublicUrl(path).data.publicUrl;
  }

  async stats(days: number) { return SupabaseApi.ok(await this.sb.rpc("merchant_stats", { p_merchant: this.m(), p_days: days })); }
  async customers(q = "") {
    let req = this.sb.from("customers").select("*, card:cards(id,balance,lifetime_points,rewards_redeemed,serial,scan_code,status)").eq("merchant_id", this.m()).eq("archived", false)
      .order("last_visit_at", { ascending: false, nullsFirst: false }).limit(500);
    const n = q.trim().replace(/[%,()]/g, "");
    if (n) req = req.or(`first_name.ilike.%${n}%,last_name.ilike.%${n}%`);
    return (SupabaseApi.ok(await req) as unknown as (Customer & { card: Customer["card"] | Customer["card"][] })[]).map((c) => ({ ...c, card: Array.isArray(c.card) ? c.card[0] : c.card }));
  }
  async customer(id: string) {
    const c = SupabaseApi.ok(await this.sb.from("customers").select("*, card:cards(id,balance,lifetime_points,rewards_redeemed,serial,scan_code,status)").eq("id", id).single()) as unknown as Customer & { card: unknown };
    return { ...c, card: Array.isArray(c.card) ? c.card[0] : c.card } as Customer;
  }
  async setVip(id: string, vip: boolean) { SupabaseApi.ok(await this.sb.from("customers").update({ vip }).eq("id", id)); }
  async transactions(o: { cardId?: string; limit?: number } = {}) {
    let req = this.sb.from("transactions").select("id,card_id,kind,delta,balance_after,reason,created_at, card:cards(customer:customers(first_name,last_name))")
      .eq("merchant_id", this.m()).order("created_at", { ascending: false }).limit(o.limit ?? 100);
    if (o.cardId) req = req.eq("card_id", o.cardId);
    return (SupabaseApi.ok(await req) as unknown as { card?: { customer?: { first_name: string; last_name: string } } }[]).map((t) => ({
      ...(t as object), customer_name: t.card?.customer ? `${t.card.customer.first_name} ${t.card.customer.last_name}` : "",
    })) as never;
  }
  async lookup(code: string) { return SupabaseApi.ok(await this.sb.rpc("lookup_card", { p_scan_code: code.trim() })); }
  async operate(cardId: string, kind: "earn" | "redeem" | "adjust", points: number | null, key: string, o: { reason?: string; rewardId?: string; force?: boolean } = {}) {
    const r = SupabaseApi.ok(await this.sb.rpc("apply_operation", {
      p_card_id: cardId, p_kind: kind, p_points: points, p_idempotency_key: key, p_reason: o.reason ?? null, p_reward_id: o.rewardId ?? null, p_force: !!o.force,
    }));
    // Mise à jour du pass Wallet (push APNs / Google) : non bloquant pour la caisse
    if (!r.replayed) this.server("/api/wallet/notify", { cardId }).catch(() => {});
    return r;
  }
  async rewards() { return SupabaseApi.ok(await this.sb.from("rewards").select("*").eq("merchant_id", this.m()).order("cost")) as Reward[]; }
  async saveReward(r: Partial<Reward>) {
    if (r.id) SupabaseApi.ok(await this.sb.from("rewards").update({ label: r.label, cost: r.cost, vip_only: r.vip_only, active: r.active }).eq("id", r.id));
    else SupabaseApi.ok(await this.sb.from("rewards").insert({ merchant_id: this.m(), label: r.label, cost: r.cost, vip_only: !!r.vip_only }));
  }
  async deleteReward(id: string) { SupabaseApi.ok(await this.sb.from("rewards").delete().eq("id", id)); }
  async promotions() { return SupabaseApi.ok(await this.sb.from("promotions").select("*").eq("merchant_id", this.m()).order("starts_at", { ascending: false })) as Promotion[]; }
  async savePromotion(p: Partial<Promotion>) {
    const row = { title: p.title, body: p.body ?? "", multiplier: p.multiplier ?? 1, starts_at: p.starts_at, ends_at: p.ends_at, active: p.active ?? true };
    if (p.id) SupabaseApi.ok(await this.sb.from("promotions").update(row).eq("id", p.id));
    else SupabaseApi.ok(await this.sb.from("promotions").insert({ ...row, merchant_id: this.m() }));
  }
  async campaigns() { return SupabaseApi.ok(await this.sb.from("campaigns").select("*").eq("merchant_id", this.m()).order("created_at", { ascending: false })) as Campaign[]; }
  async saveCampaign(c: Partial<Campaign>) {
    const row = SupabaseApi.ok(await this.sb.from("campaigns").insert({ merchant_id: this.m(), name: c.name, kind: c.kind, message: c.message, automated: !!c.automated, status: c.automated ? "scheduled" : "draft" }).select("id").single());
    if (!c.automated) await this.server("/api/wallet/campaign", { campaignId: (row as { id: string }).id });
  }
  async notifications() { return SupabaseApi.ok(await this.sb.from("notifications").select("id,title,body,status,created_at").eq("merchant_id", this.m()).order("created_at", { ascending: false }).limit(100)) as NotificationItem[]; }
  async staff() {
    const rows = SupabaseApi.ok(await this.sb.from("staff").select("user_id,role,active").eq("merchant_id", this.m())) as { user_id: string; role: Role; active: boolean }[];
    return rows.map((r) => ({ ...r, label: r.role === "owner" ? "Propriétaire" : r.role === "manager" ? "Responsable" : "Caissier" }));
  }
  async invite(email: string, role: Role) { return SupabaseApi.ok(await this.sb.rpc("invite_staff", { p_merchant: this.m(), p_email: email, p_role: role })); }
  async removeStaff(userId: string) { SupabaseApi.ok(await this.sb.from("staff").delete().eq("merchant_id", this.m()).eq("user_id", userId)); }
  async locations() { return SupabaseApi.ok(await this.sb.from("locations").select("*").eq("merchant_id", this.m()).order("created_at")) as Location[]; }
  async saveLocation(l: Partial<Location>) {
    const row = { name: l.name, address: l.address ?? "", phone: l.phone ?? "", hours: l.hours ?? "" };
    if (l.id) SupabaseApi.ok(await this.sb.from("locations").update(row).eq("id", l.id));
    else SupabaseApi.ok(await this.sb.from("locations").insert({ ...row, merchant_id: this.m() }));
  }
  async redeemPromo(code: string) { const r = SupabaseApi.ok(await this.sb.rpc("redeem_promo_code", { p_merchant: this.m(), p_code: code })); return `${r.days} jours offerts (${r.plan})`; }
  async exportCsv() {
    const r = await this.server("/api/export/customers", { merchantId: this.m() });
    return r.csv as string;
  }
  async support(subject: string, body: string) {
    const { data } = await this.sb.auth.getUser();
    SupabaseApi.ok(await this.sb.from("support_tickets").insert({ subject, body, user_id: data.user?.id, merchant_id: this.merchantId }));
  }
  async askAssistant(prompt: string) {
    const r = await this.server("/api/assistant", { merchantId: this.m(), prompt });
    return { answer: r.answer as string, remaining: r.remaining as number };
  }
  async deleteAccount() {
    await this.server("/api/account/delete", {});
    await this.sb.auth.signOut();
  }
}
