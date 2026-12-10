const MESSAGES: Record<string, string> = {
  NON_AUTHENTIFIE: "Votre session a expiré. Reconnectez-vous.",
  ABONNEMENT_INACTIF: "Un abonnement actif est nécessaire pour cette action.",
  OFFRE_INSUFFISANTE: "Cette fonctionnalité n'est pas incluse dans votre offre.",
  CARTE_INCONNUE: "Carte introuvable ou appartenant à un autre commerce.",
  CARTE_BLOQUEE: "Cette carte est bloquée.",
  SCAN_TROP_RAPPROCHE: "Cette carte vient déjà d'être créditée. Patientez ou faites confirmer par un responsable.",
  POINTS_INVALIDES: "Nombre de points invalide.",
  SOLDE_INSUFFISANT: "Solde insuffisant pour cette opération.",
  JUSTIFICATION_REQUISE: "Une justification est obligatoire (3 caractères minimum).",
  DROITS_INSUFFISANTS: "Seul un responsable ou le propriétaire peut faire cela.",
  RECOMPENSE_INVALIDE: "Récompense indisponible.",
  RECOMPENSE_VIP: "Récompense réservée aux clients VIP.",
  LIMITE_EMPLOYES: "Limite de comptes employés atteinte pour votre offre.",
  LIMITE_ETABLISSEMENTS: "Limite d'établissements atteinte pour votre offre.",
  LIMITE_CLIENTS: "Limite de clients actifs atteinte pour votre offre.",
  CODE_INVALIDE: "Code promotionnel invalide ou expiré.",
  CODE_DEJA_UTILISE: "Ce code a déjà été utilisé.",
  INVITATION_INVALIDE: "Invitation invalide ou expirée.",
  IA_NON_DISPONIBLE_DEMO: "L'assistant IA fonctionne uniquement avec le backend de production et une clé de fournisseur IA configurée. Aucune réponse simulée n'est affichée en démonstration.",
  IA_NON_CONFIGUREE: "Assistant IA non configuré sur le serveur (clé fournisseur manquante).",
  QUOTA_IA_ATTEINT: "Quota mensuel de l'assistant IA atteint.",
  CLE_IDEMPOTENCE_REQUISE: "Requête invalide.",
  ETABLISSEMENT_INVALIDE: "Établissement invalide.",
  "row-level security": "Action non autorisée pour votre compte ou votre offre.",
  "Invalid login credentials": "E-mail ou mot de passe incorrect.",
  "Network request failed": "Connexion impossible. Vérifiez votre réseau.",
};

/** Transforme une erreur serveur (codes RPC) en message français lisible. */
export function messageErreur(e: unknown): string {
  const raw = e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as { message: unknown }).message) : String(e);
  for (const [k, v] of Object.entries(MESSAGES)) if (raw.includes(k)) return v;
  return "Une erreur est survenue. Réessayez.";
}
export const codeErreur = (e: unknown) => (e instanceof Error ? e.message : String(e)).split(":")[0];
