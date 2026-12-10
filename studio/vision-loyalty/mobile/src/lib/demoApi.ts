/**
 * Environnement de DÉMONSTRATION isolé : Classic Burger 06.
 * Aucune connexion au serveur, aucun paiement. Les données (fictives, signalées comme telles dans l'interface)
 * sont stockées sur l'appareil. Les règles métier reproduisent celles du serveur (anti double scan,
 * idempotence, plafond par scan, justification des retraits, verrouillage par offre).
 */
import type { Api, Campaign, Customer, Location, NotificationItem, OpResult, Program, Promotion, Reward, Role, Session, StaffMember, Stats, Transaction } from "./types.ts";
import { has, PLANS, type Feature, type PlanCode } from "./plans.ts";

export interface KV { get(k: string): Promise<string | null>; set(k: string, v: string): Promise<void>; remove(k: string): Promise<void> }

interface Card { id: string; customer_id: string; balance: number; lifetime_points: number; rewards_redeemed: number; serial: string; scan_code: string; status: string }
interface State {
  v: 1; signedIn: boolean; plan: PlanCode; program: Program; customers: Customer[]; cards: Card[]; tx: (Transaction & { idem: string })[];
  rewards: Reward[]; promotions: Promotion[]; campaigns: Campaign[]; staff: StaffMember[]; locations: Location[]; notifications: NotificationItem[];
}

const KEY = "vl-demo-v1";
const DAY = 86400000;
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;

function rng(seed: number) {
  return () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

export function seedState(now = Date.now()): State {
  const r = rng(6);
  const program: Program = {
    id: "demo-program", merchant_id: "demo", type: "points", threshold: 10, points_per_euro: 1, reward_label: "1 burger offert",
    earn_rule: "1 burger ou crousty acheté = 1 point", terms: "Carte de démonstration. 1 point par burger ou crousty acheté. 10 points = 1 burger offert.",
    business_name: "Classic Burger 06", address: "Alpes-Maritimes", contact: "Démonstration", hours: "Tous les jours 11h30 – 23h",
    color_bg: "#120A06", color_fg: "#FFF6E8", color_accent: "#FFB020", logo_path: null, background_path: null, enrollment_code: "classicburger06demo",
    max_earn_per_scan: 20, scan_cooldown_seconds: 30,
  };
  const noms = [["Yanis", "Benali"], ["Sarah", "Martin"], ["Lucas", "Bernard"], ["Inès", "Haddad"], ["Mehdi", "Robert"], ["Léa", "Petit"], ["Nathan", "Garcia"],
    ["Camille", "Moreau"], ["Rayan", "Fontaine"], ["Chloé", "Lambert"], ["Adam", "Rousseau"], ["Emma", "Faure"]];
  const customers: Customer[] = []; const cards: Card[] = []; const tx: State["tx"] = [];
  noms.forEach(([f, l], i) => {
    const created = now - Math.floor(r() * 40 + 2) * DAY;
    const cid = `demo-c${i}`; const card: Card = { id: `demo-k${i}`, customer_id: cid, balance: 0, lifetime_points: 0, rewards_redeemed: 0, serial: `DEMO${1000 + i}`, scan_code: `VL1-DEMO-${1000 + i}`, status: "active" };
    let t = created; let last: number | null = null;
    const visites = Math.floor(r() * 14);
    for (let v = 0; v < visites; v++) {
      t += Math.floor(r() * 4 + 1) * DAY; if (t > now) break;
      const pts = 1 + Math.floor(r() * 2);
      card.balance += pts; card.lifetime_points += pts; last = t;
      tx.push({ id: `demo-t${i}-${v}`, card_id: card.id, kind: "earn", delta: pts, balance_after: card.balance, reason: null, created_at: new Date(t).toISOString(), idem: `seed-${i}-${v}` });
      if (card.balance >= 10 && r() > 0.4) {
        card.balance -= 10; card.rewards_redeemed++;
        tx.push({ id: `demo-r${i}-${v}`, card_id: card.id, kind: "redeem", delta: -10, balance_after: card.balance, reason: null, created_at: new Date(t + 60000).toISOString(), idem: `seedr-${i}-${v}` });
      }
    }
    customers.push({ id: cid, first_name: f, last_name: l, email: null, phone: null, birthday: null, vip: i === 1, tags: [], created_at: new Date(created).toISOString(), last_visit_at: last ? new Date(last).toISOString() : null, marketing_consent: i % 2 === 0 });
    cards.push(card);
  });
  return {
    v: 1, signedIn: false, plan: "elite", program, customers, cards, tx,
    rewards: [{ id: "demo-rw1", label: "1 burger offert", cost: 10, vip_only: false, active: true }, { id: "demo-rw2", label: "Menu complet offert", cost: 18, vip_only: true, active: true }],
    promotions: [], campaigns: [], notifications: [],
    staff: [{ user_id: "demo-owner", role: "owner", active: true, label: "Vous (propriétaire)" }],
    locations: [{ id: "demo-l1", name: "Classic Burger 06", address: "Alpes-Maritimes", phone: "", hours: "11h30 – 23h" }],
  };
}

export class DemoApi implements Api {
  readonly demo = true;
  private s: State | null = null;
  private kv: KV;
  private now: () => number;
  constructor(kv: KV, now: () => number = Date.now) { this.kv = kv; this.now = now; }

  private async st(): Promise<State> {
    if (this.s) return this.s;
    const raw = await this.kv.get(KEY);
    this.s = raw ? (JSON.parse(raw) as State) : seedState(this.now());
    return this.s;
  }
  private async save() { if (this.s) await this.kv.set(KEY, JSON.stringify(this.s)); }
  private async need(f: Feature) {
    const s = await this.st();
    if (!has(s.plan, f)) throw new Error(`OFFRE_INSUFFISANTE:${f}`);
  }
  private cardOf(s: State, customerId: string) { return s.cards.find((c) => c.customer_id === customerId)!; }
  private withCard(s: State, c: Customer): Customer { const k = this.cardOf(s, c.id); return { ...c, card: { ...k } }; }

  async signIn() { const s = await this.st(); s.signedIn = true; await this.save(); }
  async signUp() { await this.signIn(); return { needsConfirmation: false }; }
  async resetPassword() {}
  async signOut() { const s = await this.st(); s.signedIn = false; await this.save(); }
  async session(): Promise<Session | null> {
    const s = await this.st();
    if (!s.signedIn) return null;
    return { userId: "demo-owner", email: "demo@visionloyalty.app", demo: true, role: "owner",
      merchant: { id: "demo", name: "Classic Burger 06", slug: "classic-burger-06-demo", category: "restaurant", is_demo: true, status: "active" },
      sub: { plan: s.plan, status: "active", store: "promotional", current_period_end: null, trial_used: false } };
  }
  async createMerchant() {}
  async setDemoPlan(plan: PlanCode) { const s = await this.st(); s.plan = plan; await this.save(); }
  async reset() { this.s = seedState(this.now()); this.s.signedIn = true; await this.save(); }

  async program() { return { ...(await this.st()).program }; }
  async saveProgram(patch: Partial<Program>) {
    const s = await this.st();
    if (patch.background_path && patch.background_path !== s.program.background_path) await this.need("custom_advanced");
    if (patch.threshold !== undefined && (patch.threshold < 1 || patch.threshold > 100000)) throw new Error("POINTS_INVALIDES");
    s.program = { ...s.program, ...patch, id: s.program.id, enrollment_code: s.program.enrollment_code };
    await this.save(); return { ...s.program };
  }
  async uploadImage(_k: "logo" | "background", uri: string) { return uri; }

  async stats(days: number): Promise<Stats> {
    const s = await this.st(); const now = this.now(); const since = now - days * DAY;
    const inRange = s.tx.filter((t) => Date.parse(t.created_at) >= since);
    const earns = inRange.filter((t) => t.kind === "earn");
    const perCard = new Map<string, number>(); earns.forEach((t) => perCard.set(t.card_id, (perCard.get(t.card_id) ?? 0) + 1));
    const daily: Stats["daily"] = [];
    for (let d = Math.floor(since / DAY) * DAY; d <= now; d += DAY) {
      daily.push({ day: new Date(d).toISOString().slice(0, 10), visits: earns.filter((t) => Math.floor(Date.parse(t.created_at) / DAY) * DAY === d).length,
        new: s.customers.filter((c) => Math.floor(Date.parse(c.created_at) / DAY) * DAY === d).length });
    }
    const active = s.customers.filter((c) => Date.parse(c.last_visit_at ?? c.created_at) > now - 90 * DAY).length;
    return {
      customers: s.customers.length, new_customers: s.customers.filter((c) => Date.parse(c.created_at) >= since).length, active_customers: active,
      points_distributed: inRange.filter((t) => t.delta > 0).reduce((a, t) => a + t.delta, 0), rewards_redeemed: inRange.filter((t) => t.kind === "redeem").length,
      visits: earns.length, retention_rate: perCard.size ? Math.round((1000 * [...perCard.values()].filter((n) => n >= 2).length) / perCard.size) / 10 : null,
      visit_frequency: perCard.size ? Math.round((100 * earns.length) / perCard.size) / 100 : null, daily, empty: s.tx.length === 0,
    };
  }

  async customers(q = "") {
    const s = await this.st(); const n = q.trim().toLowerCase();
    return s.customers.filter((c) => !n || `${c.first_name} ${c.last_name}`.toLowerCase().includes(n))
      .sort((a, b) => (b.last_visit_at ?? b.created_at).localeCompare(a.last_visit_at ?? a.created_at)).map((c) => this.withCard(s, c));
  }
  async customer(id: string) { const s = await this.st(); const c = s.customers.find((x) => x.id === id); if (!c) throw new Error("CARTE_INCONNUE"); return this.withCard(s, c); }
  async setVip(id: string, vip: boolean) { await this.need("vip"); const s = await this.st(); const c = s.customers.find((x) => x.id === id); if (c) c.vip = vip; await this.save(); }
  async transactions(o: { cardId?: string; limit?: number } = {}) {
    const s = await this.st();
    return s.tx.filter((t) => !o.cardId || t.card_id === o.cardId).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, o.limit ?? 100)
      .map(({ idem: _i, ...t }) => { const k = s.cards.find((c) => c.id === t.card_id); const c = s.customers.find((x) => x.id === k?.customer_id); return { ...t, customer_name: c ? `${c.first_name} ${c.last_name}` : "" }; });
  }

  async lookup(code: string) {
    const s = await this.st(); const k = s.cards.find((c) => c.scan_code === code.trim());
    if (!k) throw new Error("CARTE_INCONNUE");
    const c = s.customers.find((x) => x.id === k.customer_id)!;
    return { card_id: k.id, customer_id: c.id, first_name: c.first_name, last_name: c.last_name, vip: c.vip, balance: k.balance, threshold: s.program.threshold,
      reward_label: s.program.reward_label, program_type: s.program.type, status: k.status, lifetime_points: k.lifetime_points, rewards_redeemed: k.rewards_redeemed };
  }

  async operate(cardId: string, kind: "earn" | "redeem" | "adjust", points: number | null, key: string, o: { reason?: string; rewardId?: string; force?: boolean } = {}): Promise<OpResult> {
    const s = await this.st();
    if (!key || key.length < 8) throw new Error("CLE_IDEMPOTENCE_REQUISE");
    const k = s.cards.find((c) => c.id === cardId); if (!k) throw new Error("CARTE_INCONNUE");
    const prev = s.tx.find((t) => t.idem === key); if (prev) return { transaction_id: prev.id, balance: prev.balance_after, replayed: true };
    if (k.status !== "active") throw new Error("CARTE_BLOQUEE");
    const p = s.program; let delta: number;
    if (kind === "earn") {
      if (!points || points < 1 || points > p.max_earn_per_scan) throw new Error(`POINTS_INVALIDES:${p.max_earn_per_scan}`);
      const last = s.tx.filter((t) => t.card_id === k.id && t.kind === "earn").map((t) => Date.parse(t.created_at)).sort().pop();
      if (last && last > this.now() - p.scan_cooldown_seconds * 1000 && !o.force) throw new Error(`SCAN_TROP_RAPPROCHE:${p.scan_cooldown_seconds}`);
      const mult = has(s.plan, "promotions") ? Math.max(1, ...s.promotions.filter((x) => x.active && Date.parse(x.starts_at) <= this.now() && Date.parse(x.ends_at) >= this.now()).map((x) => x.multiplier)) : 1;
      delta = Math.floor(points * mult);
    } else if (kind === "redeem") {
      const rw = o.rewardId ? s.rewards.find((r) => r.id === o.rewardId && r.active) : null;
      if (o.rewardId && !rw) throw new Error("RECOMPENSE_INVALIDE");
      if (rw?.vip_only && !s.customers.find((c) => c.id === k.customer_id)?.vip) throw new Error("RECOMPENSE_VIP");
      delta = -(rw ? rw.cost : p.threshold);
      if (k.balance + delta < 0) throw new Error("SOLDE_INSUFFISANT");
    } else {
      if (!o.reason || o.reason.trim().length < 3) throw new Error("JUSTIFICATION_REQUISE");
      if (!points || Math.abs(points) > 1000) throw new Error("POINTS_INVALIDES:1000");
      delta = points; if (k.balance + delta < 0) throw new Error("SOLDE_INSUFFISANT");
    }
    k.balance += delta;
    if (kind === "earn") k.lifetime_points += delta;
    if (kind === "redeem") k.rewards_redeemed++;
    const c = s.customers.find((x) => x.id === k.customer_id); if (c) c.last_visit_at = new Date(this.now()).toISOString();
    const t = { id: uid("t"), card_id: k.id, kind, delta, balance_after: k.balance, reason: o.reason?.trim() || null, created_at: new Date(this.now()).toISOString(), idem: key };
    s.tx.push(t); await this.save();
    return { transaction_id: t.id, balance: k.balance, delta, replayed: false, reward_available: k.balance >= p.threshold };
  }

  async rewards() { return [...(await this.st()).rewards]; }
  async saveReward(r: Partial<Reward>) {
    const s = await this.st();
    if (!r.label || r.label.length < 2 || !r.cost || r.cost < 1) throw new Error("RECOMPENSE_INVALIDE");
    if (r.vip_only) await this.need("vip");
    const ex = s.rewards.find((x) => x.id === r.id);
    if (ex) Object.assign(ex, r); else s.rewards.push({ id: uid("rw"), label: r.label, cost: r.cost, vip_only: !!r.vip_only, active: true });
    await this.save();
  }
  async deleteReward(id: string) { const s = await this.st(); s.rewards = s.rewards.filter((r) => r.id !== id); await this.save(); }
  async promotions() { return [...(await this.st()).promotions]; }
  async savePromotion(p: Partial<Promotion>) {
    await this.need("promotions"); const s = await this.st();
    if (!p.title || !p.starts_at || !p.ends_at || Date.parse(p.ends_at) <= Date.parse(p.starts_at)) throw new Error("Dates invalides");
    const ex = s.promotions.find((x) => x.id === p.id);
    if (ex) Object.assign(ex, p); else s.promotions.push({ id: uid("pr"), title: p.title, body: p.body ?? "", multiplier: p.multiplier ?? 1, starts_at: p.starts_at, ends_at: p.ends_at, active: p.active ?? true });
    await this.save();
  }
  async campaigns() { return [...(await this.st()).campaigns]; }
  async saveCampaign(c: Partial<Campaign>) {
    await this.need("wallet_notifications"); if (c.automated) await this.need("automations");
    if (c.kind === "birthday") await this.need("birthday");
    const s = await this.st();
    const camp: Campaign = { id: uid("cp"), name: c.name ?? "Campagne", kind: c.kind ?? "broadcast", message: (c.message ?? "").slice(0, 300), automated: !!c.automated, status: c.automated ? "scheduled" : "sent", created_at: new Date(this.now()).toISOString() };
    s.campaigns.unshift(camp);
    if (!camp.automated) s.notifications.unshift({ id: uid("n"), title: camp.name, body: camp.message, status: "sent", created_at: camp.created_at });
    await this.save();
  }
  async notifications() { return [...(await this.st()).notifications]; }
  async staff() { return [...(await this.st()).staff]; }
  async invite(email: string, role: Role) {
    const s = await this.st(); const lim = PLANS.find((p) => p.code === s.plan)!.maxEmployees;
    if (lim !== null && s.staff.filter((x) => x.role !== "owner").length >= lim) throw new Error(`LIMITE_EMPLOYES:${lim}`);
    s.staff.push({ user_id: uid("u"), role, active: true, label: `${email} (invitation démo)` }); await this.save();
    return "demo-invitation";
  }
  async removeStaff(id: string) { const s = await this.st(); s.staff = s.staff.filter((x) => x.user_id !== id || x.role === "owner"); await this.save(); }
  async locations() { return [...(await this.st()).locations]; }
  async saveLocation(l: Partial<Location>) {
    const s = await this.st(); const ex = s.locations.find((x) => x.id === l.id);
    if (ex) Object.assign(ex, l);
    else {
      const lim = PLANS.find((p) => p.code === s.plan)!.maxLocations;
      if (s.locations.length >= lim) throw new Error(`LIMITE_ETABLISSEMENTS:${lim}`);
      s.locations.push({ id: uid("l"), name: l.name ?? "Établissement", address: l.address ?? "", phone: l.phone ?? "", hours: l.hours ?? "" });
    }
    await this.save();
  }
  async redeemPromo(): Promise<string> { throw new Error("CODE_INVALIDE"); }
  async exportCsv() {
    await this.need("csv_export"); const s = await this.st();
    const rows = s.customers.map((c) => { const k = this.cardOf(s, c.id); return [c.first_name, c.last_name, c.email ?? "", k.balance, k.lifetime_points, k.rewards_redeemed, c.created_at, c.last_visit_at ?? ""]; });
    return ["prenom;nom;email;solde;points_cumules;recompenses;inscription;derniere_visite", ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";"))].join("\n");
  }
  async support() {}
  async deleteAccount() { await this.kv.remove(KEY); this.s = null; }
  async askAssistant(): Promise<{ answer: string; remaining: number }> {
    await this.need("ai_assistant");
    throw new Error("IA_NON_DISPONIBLE_DEMO");
  }
  async resetDemo() { await this.reset(); }
}
