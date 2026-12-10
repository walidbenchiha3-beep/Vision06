// Copie de mobile/src/lib/legal.ts : modifier les deux fichiers ensemble.
/** Textes juridiques (version 1.0). Les mentions entre crochets doivent être complétées par l'éditeur avant publication. */
export type Section = { h: string; p: string };

export const PRIVACY: Section[] = [
  { h: "Responsable du traitement", p: "[Raison sociale de l'éditeur], [adresse], [SIREN]. Contact : privacy@visionloyalty.app. Pour les données des clients finaux, chaque commerçant est responsable du traitement et Vision Loyalty agit en sous-traitant (art. 28 RGPD)." },
  { h: "Données traitées", p: "Commerçants et employés : e-mail, nom, informations du commerce, rôle, journal d'actions. Clients finaux : prénom, nom, et facultativement e-mail, téléphone, date d'anniversaire ; solde de points, historique des visites et récompenses. Aucune donnée bancaire n'est traitée : les paiements passent par l'App Store ou Google Play." },
  { h: "Finalités et bases légales", p: "Fourniture du service de fidélité (exécution du contrat) ; sécurité, prévention de la fraude et journal d'audit (intérêt légitime) ; communications marketing sur les cartes Wallet uniquement avec le consentement du client, retirable à tout moment ; obligations comptables (obligation légale)." },
  { h: "Destinataires et sous-traitants", p: "Supabase (hébergement base de données et authentification), Vercel (hébergement web), RevenueCat (état des abonnements), Apple et Google (cartes Wallet et notifications), [fournisseur IA] pour l'assistant marketing Elite, qui ne reçoit que des statistiques agrégées sans données nominatives. Les commerces sont strictement isolés : un commerçant n'accède jamais aux données d'un autre." },
  { h: "Durées de conservation", p: "Données du compte : durée de l'abonnement puis suppression sous 30 jours. Clients finaux inactifs depuis 3 ans : suppression ou anonymisation. Journal d'audit : 1 an. Données de facturation des stores : selon les obligations légales." },
  { h: "Vos droits", p: "Accès, rectification, effacement, limitation, opposition et portabilité : privacy@visionloyalty.app. La suppression du compte est disponible directement dans l'application (Paramètres → Supprimer mon compte). Réclamation possible auprès de la CNIL (cnil.fr)." },
  { h: "Sécurité", p: "Chiffrement en transit (TLS), cloisonnement par commerce au niveau de la base de données (Row Level Security), double authentification obligatoire pour l'administration, journal d'audit non modifiable, signature cryptographique des cartes Apple Wallet et Google Wallet." },
  { h: "Appareil photo", p: "L'appareil photo sert uniquement à scanner les cartes de fidélité. Aucune image n'est enregistrée ni transmise." },
];

export const TERMS: Section[] = [
  { h: "Objet", p: "Les présentes conditions régissent l'utilisation de Vision Loyalty, service de cartes de fidélité numériques destiné aux professionnels, édité par [Raison sociale de l'éditeur]." },
  { h: "Abonnements", p: "Offres Starter (9,99 €/mois), Pro (19,99 €/mois) et Elite (29,99 €/mois), TTC. Paiement via le compte App Store ou Google Play, renouvellement automatique sauf résiliation au moins 24 heures avant la fin de la période en cours, depuis les réglages du store. Essai gratuit de 7 jours pour les nouveaux abonnés éligibles : sans résiliation, l'abonnement payant démarre à la fin de l'essai." },
  { h: "Limites des offres", p: "Les limites (clients actifs, établissements, employés, quota de l'assistant IA) sont appliquées par le serveur. « Clients illimités » (Elite) s'entend sous réserve d'un usage raisonnable correspondant à l'activité normale de 3 établissements au plus." },
  { h: "Obligations du commerçant", p: "Le commerçant définit librement son programme et honore les récompenses annoncées. Il informe ses clients du traitement de leurs données, recueille leur consentement pour les communications et n'attribue des points qu'en contrepartie d'achats réels." },
  { h: "Fraude", p: "Les clients ne peuvent jamais s'attribuer de points. Toute opération est tracée. Vision Loyalty peut suspendre un compte en cas de fraude ou d'usage abusif, après notification sauf urgence." },
  { h: "Disponibilité et responsabilité", p: "Le service est fourni avec une obligation de moyens. Les fonctionnalités Wallet dépendent d'Apple et de Google. La responsabilité de l'éditeur est limitée au montant payé sur les 12 derniers mois, sauf faute lourde." },
  { h: "Résiliation et suppression", p: "Résiliation de l'abonnement depuis le store. Suppression du compte depuis l'application ; les données sont effacées sous 30 jours." },
  { h: "Droit applicable", p: "Droit français. Médiation de la consommation : [médiateur]. Tribunaux compétents : [ville]." },
];
