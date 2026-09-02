import { SectorTarget, ExperienceLevel, CountryFocus } from '../types';

export interface SampleProfile {
  id: string;
  name: string;
  role: string;
  sector: SectorTarget;
  experienceLevel: ExperienceLevel;
  country: CountryFocus;
  countryLabel: string;
  city: string;
  cvText: string;
  sampleJobOffer: {
    title: string;
    company: string;
    text: string;
  };
}

export const SAMPLE_PROFILES: SampleProfile[] = [
  {
    id: 'sample_finance_dakar',
    name: 'Aïssatou Diallo',
    role: 'Analyste Financier & Contrôle de Gestion',
    sector: 'banque_microfinance',
    experienceLevel: 'confirme',
    country: 'sn',
    countryLabel: 'Sénégal (Dakar)',
    city: 'Dakar',
    cvText: `AÏSSATOU DIALLO
Dakar, Sénégal | +221 77 123 45 67 | a.diallo@example.com | LinkedIn: /in/aissatou-diallo-fin

RÉSUMÉ PROFESSIONNEL
Analyste financière rigoureuse avec 4 ans d'expérience dans le secteur bancaire et la microfinance à Dakar. Spécialisée dans l'évaluation des risques de crédit et l'optimisation des tableaux de bord financiers selon le référentiel SYSCOHADA révisé.

EXPÉRIENCES PROFESSIONNELLES
Chargée d'Études Financières — Baobab Sénégal, Dakar (2022 - Présent)
- Analyse de plus de 120 dossiers de crédit PME/TPE par an.
- Élaboration de prévisions budgétaires et suivi des écarts mensuels.
- Automatisation des reportings sur Excel/Power BI réduisant le temps de clôture mensuelle de 3 jours.

Assistante Contrôleur de Gestion — Société Générale Sénégal (2020 - 2022)
- Suivi des indicateurs clés de rentabilité des agences régionales.
- Participation à la migration du système d'information comptable.

FORMATIONS
- Master 2 Banque & Finance — BEM Dakar (2018 - 2020)
- Licence Sciences Économiques & Gestion — UCAD, Dakar (2015 - 2018)

COMPÉTENCES
- Normes SYSCOHADA Révisé, IFRS, Analyse de bilan & flux de trésorerie.
- Modélisation financière, Power BI, Excel avancé (VBA/Power Query), SAP.
- Langues : Français (Courant), Wolof (Bilingue), Anglais (Opérationnel).`,
    sampleJobOffer: {
      title: 'Responsable Contrôle de Gestion & Risques PME',
      company: 'Coris Bank International Sénégal',
      text: `Coris Bank International Sénégal recherche un(e) Contrôleur de Gestion Senior basé(e) à Dakar.

Responsabilités :
- Piloter le processus budgétaire annuel et le plan à moyen terme.
- Analyser la rentabilité par ligne de produits et par réseau d'agences.
- Assurer la conformité des états financiers avec les exigences de la BCEAO et le SYSCOHADA révisé.
- Concevoir des tableaux de bord dynamiques pour le Comité de Direction.

Profil :
- Bac+5 en Finance / Contrôle de gestion / Audit (BEM, ISM, CESAG ou équivalent).
- Minimum 3 ans d'expérience confirmée en institution financière ou cabinet d'audit.
- Maîtrise de Power BI et des modélisations financières complexes.`
    }
  },
  {
    id: 'sample_logistics_douala',
    name: 'Samuel Etoile Eboué',
    role: 'Responsable Logistique & Transit Maritime',
    sector: 'logistique_transit',
    experienceLevel: 'confirme',
    country: 'cm',
    countryLabel: 'Cameroun (Douala)',
    city: 'Douala',
    cvText: `SAMUEL ETOILE EBOUÉ
Douala, Cameroun | +237 699 88 77 66 | samuel.eboue@example.com

PROFIL
Cadre logistique avec 5 ans d'expertise dans le dédouanement, le transit portuaire à Douala (PAD) et la gestion de la chaîne d'approvisionnement en zone CEMAC.

EXPÉRIENCES
Superviseur Logistique & Douane — Bolloré Transport & Logistics / AGL Douala (2021 - 2024)
- Gestion des opérations de transit import/export pour 80 conteneurs par mois.
- Réduction des frais de surestaries portuaires de 22% grâce à l'anticipation documentaire sur le Guichet Unique (GUCE).
- Négociation des contrats avec les transporteurs terrestres vers le Tchad et la RCA.

Coordinateur Approvisionnements — Groupe Chococam, Douala (2019 - 2021)
- Gestion des stocks de matières premières et packaging (2 000 m² d'entrepôt).
- Optimisation du taux de rotation des stocks de 18%.

FORMATION
- Master en Management Logistique & Transport — IUT de Douala (2019)
- Licence Professionnelle Commerce International (2017)

COMPÉTENCES
- Procédures douanières CEMAC, Système Sydonia++, GUCE, Incoterms 2020.
- ERP SAP SD/MM, WMS, Excel avancé.`,
    sampleJobOffer: {
      title: 'Supply Chain & Customs Operations Manager CEMAC',
      company: 'CFAO Motors Cameroun',
      text: `CFAO recrute pour sa filiale au Cameroun son Responsable des Opérations Douanes & Logistique.

Missions :
- Superviser l'ensemble des flux d'importation de véhicules et pièces de rechange au Port de Douala et Kribi.
- Optimiser les délais de dédouanement et sécuriser la conformité réglementaire.
- Piloter les prestataires transitaires et transporteurs.
- Réduire les coûts logistiques globaux.

Exigences :
- Expérience confirmée de 4+ ans en gestion du transit maritime en Afrique Centrale.
- Maîtrise experte des réglementations douanières et des outils digitaux portuaires.`
    }
  }
];
